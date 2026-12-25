"""The runtime: a clock, the modules, and one action at a time."""
import json
import random

from .bus import Bus
from .modules import (REST, Attachment, Attention, EpisodicMemory, Homeostasis, Motivation,
                      Perception, WorkingMemory)
from .reasoning import RuleReasoner
from .world import WORLDS, World

TICK = 5            # seconds
BOUT = 120          # length of one engagement
REST_BOUT = 300
ASSOCIATE = 15
CONSOLIDATE = 1800
# All off reproduces v0.1. "attachment" is how strongly bonds pull.
CONFIG = {"forget_days": None, "retry_hours": None, "attachment": 0.0}


class Mind:
    def __init__(self, seed=0, world=None, reasoner=None, ablate=(), sink=None, config=None):
        self.t = 0
        self.rng = random.Random(seed)
        self.world = world or World()
        self.reasoner = reasoner or RuleReasoner()
        self.ablate = frozenset(ablate)
        self.config = {**CONFIG, **(config or {})}
        self.reward_off = False     # experiment switch: learning yields no reward
        self.action = None
        self.bus = Bus(lambda: self.t, sink)
        self.perception = Perception(self)
        self.homeostasis = Homeostasis(self)
        self.memory = EpisodicMemory(self)
        self.attachment = Attachment(self)
        self.motivation = Motivation(self)
        self.attention = Attention(self)
        self.working_memory = WorkingMemory(self)
        self.modules = [self.perception, self.homeostasis, self.memory,
                        self.attachment, self.motivation, self.attention, self.working_memory]
        self.bus.subscribe("observation", self._accumulate)

    def step(self):
        self.t += TICK
        self.homeostasis.tick(TICK, self.action and self.action["goal"])
        if self.t % ASSOCIATE == 0:
            self.memory.associate()
        if self.t % CONSOLIDATE == 0:
            self.memory.consolidate()
            self.attachment.fade(CONSOLIDATE)
        if self.action:
            self._continue()
        else:
            self._deliberate()

    def run(self, seconds):
        end = self.t + seconds
        while self.t < end:
            self.step()
        return self

    def _deliberate(self):
        selected = self.attention.select(self.motivation.urges())
        if not selected:
            return
        chosen, workspace = selected
        wm = self.working_memory
        wm.hold(chosen)
        goal, why = self.reasoner.decide(
            wm.s["contents"], self.homeostasis.s, wm.s["recent_actions"], self.rng)
        d = self.bus.publish("reasoning", "decision", {
            "goal": goal, "why": why, "reasoner": self.reasoner.name}, [workspace.id])
        if goal is None:
            return
        wm.did(goal)
        self.action = {"goal": goal, "until": self.t + (REST_BOUT if goal == REST else BOUT),
                       "cause": d.id, "n": 0, "progress": 0.0, "error": 0.0}

    def _continue(self):
        a = self.action
        if a["goal"] != REST:
            self.perception.observe(a["goal"])
        if self.t >= a["until"]:
            self.action = None
            if a["n"]:
                self.memory.record(a["goal"], a["progress"] / a["n"], a["error"] / a["n"], a["cause"])

    def _accumulate(self, sig):
        a = self.action
        a["n"] += 1
        a["progress"] += sig.data["progress"]
        a["error"] += sig.data["error"]

    # Snapshots -----------------------------------------------------------
    def snapshot(self):
        r = self.rng.getstate()
        return json.dumps({
            "t": self.t, "rng": [r[0], list(r[1]), r[2]], "next_id": self.bus.next_id,
            "reward_off": self.reward_off, "config": self.config, "action": self.action, "world": self.world.dump(),
            "modules": {m.name: m.s for m in self.modules}})

    @classmethod
    def restore(cls, snapshot, reseed=None, **kwargs):
        """Rebuild a mind. `reseed` gives a fork its own random stream."""
        d = json.loads(snapshot)
        m = cls(**{"world": WORLDS[d["world"].get("kind", "objects")](),
                   "config": d.get("config"), **kwargs})
        m.t, m.action, m.reward_off = d["t"], d["action"], d["reward_off"]
        m.bus.next_id = d["next_id"]
        m.world.load(d["world"])
        for mod in m.modules:
            mod.s = d["modules"].get(mod.name, mod.s)  # older snapshots lack newer modules
        if reseed is None:
            r = d["rng"]
            m.rng.setstate((r[0], tuple(r[1]), r[2]))
        else:
            m.rng = random.Random(f"mind-{reseed}")
            m.world.rng = random.Random(f"world-{reseed}")
        return m
