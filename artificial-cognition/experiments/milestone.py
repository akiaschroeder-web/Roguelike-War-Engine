"""Does ACE find something to do, remember it, and become different because of it?

Run from artificial-cognition/:  python -m experiments.milestone
The conditions and statistics were written before looking at any results, except
the two marked exploratory, which were added after seeing the first run.
"""
import json
import random
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from ace.mind import Mind
from ace.reasoning import RandomReasoner
from ace.world import ITEMS, World

HOUR, DAY = 3600, 86400
# Matched pairs: same size and noise, different content.
NURSERY = {"A": ["star_atlas", "music_box", "wall_clock"],
           "B": ["field_guide", "logic_puzzles", "wall_clock"]}
N = 16


def shares(mind, seconds):
    """Proportion of self-chosen activities going to each item."""
    c = Counter()
    mind.bus.subscribe("decision", lambda s: c.update([s.data["goal"]]))
    mind.run(seconds)
    total = sum(c[i] for i in ITEMS)
    return {i: c[i] / total if total else 0.0 for i in ITEMS}, total


def newborn():
    return Mind(seed=0, world=World(seed=0)).run(HOUR // 6).snapshot()


def rear_and_test(args):
    snap, group, seed = args
    m = Mind.restore(snap, reseed=f"rear-{group}-{seed}")
    m.world.available = NURSERY[group]
    reared = m.run(DAY).snapshot()
    out = {"group": group}
    for wipe in ("nothing", "episodes", "predictions", "both"):
        # Every fork meets the same full habitat; only its past differs.
        t = Mind.restore(reared, reseed=f"test-{group}-{seed}")
        t.world.available = list(ITEMS)
        if wipe in ("episodes", "both"):
            t.memory.s = t.memory.fresh()
        if wipe in ("predictions", "both"):
            t.perception.s = t.perception.fresh()
        out[wipe], _ = shares(t, 6 * HOUR)
        if wipe == "nothing":  # exploratory: does the difference last?
            t = Mind.restore(t.snapshot()).run(3 * DAY)
            out["after_3_shared_days"], _ = shares(Mind.restore(t.snapshot()), 6 * HOUR)
    return out


def tv(a, b):
    return sum(abs(a[i] - b[i]) for i in ITEMS) / 2


def separation(dists, labels):
    between, within = [], []
    for i in range(len(dists)):
        for j in range(i):
            (within if labels[i] == labels[j] else between).append(tv(dists[i], dists[j]))
    b, w = sum(between) / len(between), sum(within) / len(within)
    return b, w


def permutation_test(dists, labels, rounds=1000):
    b, w = separation(dists, labels)
    rng = random.Random(0)
    hits = 0
    for _ in range(rounds):
        shuffled = rng.sample(labels, len(labels))
        pb, pw = separation(dists, shuffled)
        hits += pb - pw >= b - w
    return {"between": b, "within": w, "p": (hits + 1) / (rounds + 1)}


def alone(args):
    """Two days in the full habitat; report day 2."""
    kind, seed = args
    m = Mind(seed=f"alone-{seed}", world=World(seed=seed),
             reasoner=RandomReasoner() if kind == "random" else None,
             ablate=() if kind in ("intact", "random") else (kind,))
    m.run(DAY)
    s, n = shares(m, DAY)
    return kind, n, s["static_screen"]


def corr(x, y):
    mx, my = sum(x) / len(x), sum(y) / len(y)
    sx = sum((a - mx) ** 2 for a in x) ** .5
    sy = sum((b - my) ** 2 for b in y) ** .5
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / (sx * sy) if sx and sy else 0.0


def extinction(seed):
    """After two days, stop learning from yielding reward. Do preferences last?"""
    m = Mind(seed=f"ext-{seed}", world=World(seed=0)).run(DAY)
    before, _ = shares(m, DAY)
    m = Mind.restore(m.snapshot())
    m.reward_off = True
    first, _ = shares(m, 6 * HOUR)
    m = Mind.restore(m.snapshot()).run(2 * DAY)
    late, _ = shares(Mind.restore(m.snapshot()), 6 * HOUR)
    v = [[d[i] for i in ITEMS] for d in (before, first, late)]
    return v


def match_test(pasts, futures, rounds=5000):
    """Chance of pairing pasts with futures this well if individuals were interchangeable."""
    r = [[corr(p, f) for p in pasts] for f in futures]
    n, rng = len(r), random.Random(0)
    actual = sum(r[i][i] for i in range(n))
    hits = sum(sum(r[i][j] for i, j in enumerate(rng.sample(range(n), n))) >= actual
               for _ in range(rounds))
    return (hits + 1) / (rounds + 1)


def mean(xs):
    return sum(xs) / len(xs)


def main(n=N):
    result = {"n_per_group": n}
    with ProcessPoolExecutor() as pool:
        snap = newborn()
        a = pool.map(alone, [(k, s) for k in ("intact", "random", "memory", "motivation")
                             for s in range(n)])
        r = pool.map(rear_and_test, [(snap, g, s) for g in "AB" for s in range(n)])
        e = pool.map(extinction, range(n))
        a, r, e = list(a), list(r), list(e)
    result["left_alone"] = {
        k: {"activities_per_day": mean([x[1] for x in a if x[0] == k]),
            "static_share": mean([x[2] for x in a if x[0] == k])}
        for k in ("intact", "random", "memory", "motivation")}
    labels = [x["group"] for x in r]
    result["rearing"] = {w: permutation_test([x[w] for x in r], labels)
                         for w in ("nothing", "episodes", "predictions", "both",
                                   "after_3_shared_days")}
    own = {g: [i for i in NURSERY[g] if i != "wall_clock"] for g in "AB"}
    result["share_on_own_nursery_pair"] = mean(
        [sum(x["nothing"][i] for i in own[x["group"]]) for x in r])
    result["share_on_other_nursery_pair"] = mean(
        [sum(x["nothing"][i] for i in own["B" if x["group"] == "A" else "A"]) for x in r])
    # Own past versus other subjects' pasts: is the preference individual?
    result["extinction"] = {}
    for k, name in ((1, "first_6h"), (2, "after_2_days")):
        own_r = [corr(x[0], x[k]) for x in e]
        other_r = [mean([corr(y[0], x[k]) for y in e if y is not x]) for x in e]
        result["extinction"][name] = {
            "own_past": mean(own_r), "others_past": mean(other_r),
            "p_exploratory": match_test([x[0] for x in e], [x[k] for x in e])}
    return result


if __name__ == "__main__":
    res = main(int(sys.argv[1]) if len(sys.argv) > 1 else N)
    Path("data").mkdir(exist_ok=True)
    Path("data/milestone.json").write_text(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
