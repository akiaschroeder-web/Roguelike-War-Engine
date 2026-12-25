"""The cognitive modules. Each keeps JSON-serialisable state in `self.s`.

Numbers here are engineering assumptions, not claims about brains.
"""
import math

REST = "rest"
DRIVES = ("novelty", "load", "familiarity", "uncertainty", "satisfaction")


def clamp(x):
    return min(1.0, max(0.0, x))


class Module:
    name = "module"

    def __init__(self, mind):
        self.mind, self.bus = mind, mind.bus
        self.s = self.fresh()

    def fresh(self):
        return {}

    @property
    def off(self):
        return self.name in self.mind.ablate


class Perception(Module):
    """Predicts each observation, measures the error, and learns from it."""
    name = "perception"

    def fresh(self):
        return {"pred": {}, "err": {}}

    def recall_fact(self, item, facet):
        """Current belief about one fact, and how often it has been studied.

        With forgetting on, a belief fades towards "no idea" (0.5) since last use;
        each repetition makes it fade more slowly."""
        guess, n, used = self.s["pred"].get(item, {}).get(str(facet), (0.5, 0, 0))
        days = self.mind.config["forget_days"]
        if days and n:
            guess = 0.5 + (guess - 0.5) * math.exp(-(self.mind.t - used) / (86400 * days * n))
        return guess, n

    def observe(self, item):
        m = self.mind
        seen = m.world.observe(item, m.t)
        facet, x = seen["facet"], seen["x"]
        table = self.s["pred"].setdefault(item, {})
        guess, n = self.recall_fact(item, facet)
        expected, target = guess, x
        if "parent" in seen:
            # How facts combine is given; the facts themselves must be learned.
            parent, g, mix = seen["parent"], seen["parent_facet"], seen["mix"]
            base, base_n = self.recall_fact(parent, g)
            expected = mix * base + (1 - mix) * guess
            target = clamp((x - mix * base) / (1 - mix))
            if base_n and not self.off:  # using a basic skill keeps it fresh
                self.s["pred"][parent][str(g)] = (base, base_n, m.t)
        error = abs(x - expected)
        # Learning is slower under high cognitive load.
        rate = max(0.1, 1 / (n + 1)) * (1 - 0.5 * m.homeostasis.s["load"])
        if not self.off:
            table[str(facet)] = (guess + rate * (target - guess), n + 1, m.t)
        fast, slow = self.s["err"].get(item, (0.25, 0.25))
        fast += 0.10 * (error - fast)
        slow += 0.02 * (error - slow)
        self.s["err"][item] = (fast, slow)
        # Reward is *improvement* in prediction, not surprise itself. It is signed:
        # counting only gains makes pure noise look rewarding (research/observations.md).
        progress = 0.0 if m.reward_off else max(-1.0, min(1.0, 8 * (slow - fast)))
        self.bus.publish(self.name, "observation", {
            "item": item, "error": error, "novelty": 1 / (n + 1), "progress": progress})


class Homeostasis(Module):
    """Five internal variables with their own dynamics."""
    name = "homeostasis"

    def __init__(self, mind):
        super().__init__(mind)
        self.bus.subscribe("observation", self.on_observation)

    def fresh(self):
        return {"novelty": 0.5, "load": 0.2, "familiarity": 0.0,
                "uncertainty": 0.5, "satisfaction": 0.0}

    def tick(self, dt, acting):
        if self.off:
            return
        s = self.s
        s["novelty"] *= math.exp(-dt / 3600)
        s["satisfaction"] *= math.exp(-dt / 3600)
        if acting and acting != REST:
            s["load"] += (1 - s["load"]) * (1 - math.exp(-dt / 2400))
        else:
            s["load"] *= math.exp(-dt / (900 if acting == REST else 2400))

    def on_observation(self, sig):
        if self.off:
            return
        s, d = self.s, sig.data
        s["novelty"] += 0.08 * d["novelty"] * (1 - s["novelty"])
        s["familiarity"] += 0.01 * ((1 - d["novelty"]) - s["familiarity"])
        s["uncertainty"] += 0.03 * (clamp(3 * d["error"]) - s["uncertainty"])
        s["satisfaction"] += 0.03 * (clamp(d["progress"]) - s["satisfaction"])

    def boredom(self):
        return clamp((0.6 - self.s["novelty"]) / 0.6)

    def fatigue(self):
        return clamp((self.s["load"] - 0.4) / 0.6)


class EpisodicMemory(Module):
    """Stores episodes with the internal state they happened in."""
    name = "memory"
    CAPACITY = 600

    def fresh(self):
        return {"episodes": [], "prime": {}}

    def record(self, item, satisfaction, surprise, cause):
        sig = self.bus.publish(self.name, "episode", {
            "item": item, "satisfaction": satisfaction, "surprise": surprise}, [cause])
        if not self.off:
            self.s["episodes"].append({
                "id": sig.id, "t": self.mind.t, "item": item, "satisfaction": satisfaction,
                "strength": 0.3 + abs(satisfaction) + surprise,
                "state": dict(self.mind.homeostasis.s)})

    def _weight(self, e):
        now, then = self.mind.homeostasis.s, e["state"]
        distance = sum([abs(now[k] - then[k]) for k in DRIVES]) / len(DRIVES)
        return e["strength"] * math.exp(-(self.mind.t - e["t"]) / 172800) * math.exp(-3 * distance)

    def by_item(self):
        groups = {}
        for e in () if self.off else self.s["episodes"]:
            groups.setdefault(e["item"], []).append(e)
        return groups

    def expect(self, eps):
        """Expected satisfaction given an item's episodes, favouring similar past states."""
        if not eps:
            return 0.0, 0, []
        scored = [(self._weight(e), e) for e in eps[-30:]]
        total = sum(w for w, _ in scored) or 1e-9
        value = sum(w * e["satisfaction"] for w, e in scored) / total
        top = sorted(scored, key=lambda p: -p[0])[:2]
        return value, len(eps), [e["id"] for _, e in top]

    def associate(self):
        """Spontaneous recall. Recalled episodes prime motivation and are strengthened."""
        prime = self.s["prime"]
        for k in list(prime):
            prime[k][0] *= 0.7
            if prime[k][0] < 0.02:
                del prime[k]
        eps = self.s["episodes"]
        if self.off or not eps:
            return
        pool = self.mind.rng.sample(eps, min(12, len(eps)))
        best = max(pool, key=self._weight)
        best["strength"] = min(2.0, best["strength"] + 0.02)
        sig = self.bus.publish(self.name, "recall", {"item": best["item"]}, [best["id"]])
        prime[best["item"]] = [best["satisfaction"], sig.id]

    def consolidate(self):
        eps = self.s["episodes"]
        for e in eps:
            e["strength"] *= 0.99
        if len(eps) > self.CAPACITY:
            keep = {e["id"] for e in sorted(eps, key=lambda e: -e["strength"])[:self.CAPACITY]}
            self.s["episodes"] = [e for e in eps if e["id"] in keep]


class Attachment(Module):
    """Bonds to particular activities. Everyone starts with none.

    A bond grows only from satisfying episodes with that activity and fades without them."""
    name = "attachment"
    GROWTH, FADE_DAYS = 0.2, 2

    def __init__(self, mind):
        super().__init__(mind)
        self.bus.subscribe("episode", self.on_episode)

    def fresh(self):
        return {"bonds": {}}

    def on_episode(self, sig):
        if self.mind.config["attachment"]:
            bonds, item = self.s["bonds"], sig.data["item"]
            bond = bonds.get(item, 0.0)
            bonds[item] = bond + self.GROWTH * clamp(sig.data["satisfaction"]) * (1 - bond)

    def fade(self, dt):
        for item in self.s["bonds"]:
            self.s["bonds"][item] *= math.exp(-dt / (86400 * self.FADE_DAYS))

    def pull(self, item):
        return self.mind.config["attachment"] * self.s["bonds"].get(item, 0.0)


class Motivation(Module):
    """Turns internal state and memory into competing urges."""
    name = "motivation"

    def urges(self):
        if self.off:
            return []
        m, h = self.mind, self.mind.homeostasis
        bored, tired = h.boredom(), h.fatigue()
        # An unfamiliar, unpredictable world makes trying new things less inviting.
        boldness = (0.4 + 0.6 * h.s["familiarity"]) * (1 - 0.5 * h.s["uncertainty"])
        state = self.bus.publish(h.name, "state", dict(h.s))
        out = []
        episodes = m.memory.by_item()
        for item in m.world.available:
            value, n, sources = m.memory.expect(episodes.get(item))
            retry = m.config["retry_hours"]
            if retry and n:  # old impressions stop counting, so things get another try
                n = sum([math.exp(-(m.t - e["t"]) / (3600 * retry)) for e in episodes[item][-30:]])
            prime = m.memory.s["prime"].get(item)
            strength = (value + 0.5 * boldness / (1 + n) + 0.15 * bored
                        + (0.2 * prime[0] if prime else 0) - 0.5 * tired)
            strength += m.attachment.pull(item)
            causes = [state.id, *sources] + ([prime[1]] if prime else [])
            out.append(self.bus.publish(self.name, "urge", {
                "goal": item, "expected": round(value, 4), "times_tried": round(n, 1)},
                causes, strength))
        out.append(self.bus.publish(self.name, "urge", {
            "goal": REST, "expected": 0.0, "times_tried": 0}, [state.id], 0.8 * tired))
        return out


class Attention(Module):
    """Limited capacity: only the strongest signals reach working memory."""
    name = "attention"
    THRESHOLD = 0.08

    def select(self, signals):
        load = self.mind.homeostasis.s["load"]
        capacity = len(signals) if self.off else 4 if load < 0.4 else 3 if load < 0.7 else 2
        noisy = sorted(signals, key=lambda s: -(s.salience + self.mind.rng.gauss(0, 0.03)))
        chosen = [s for s in noisy[:capacity] if s.salience > self.THRESHOLD]
        if not chosen:
            return None
        return chosen, self.bus.publish(self.name, "workspace", {
            "contents": [s.data["goal"] for s in chosen]}, [s.id for s in chosen])


class WorkingMemory(Module):
    """What the reasoner can currently see."""
    name = "working_memory"

    def fresh(self):
        return {"contents": [], "recent_actions": []}

    def hold(self, urges):
        self.s["contents"] = [{**u.data, "urge": round(u.salience, 4)} for u in urges]

    def did(self, goal):
        self.s["recent_actions"] = (self.s["recent_actions"] + [goal])[-5:]
