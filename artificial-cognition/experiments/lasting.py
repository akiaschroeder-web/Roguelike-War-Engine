"""Do skills that build on each other make early experience matter permanently?

Run from artificial-cognition/:  python -m experiments.lasting

2 x 2 design: skills build on each other or not, unused skills fade or not.
Measures, horizons and tests were fixed before any outcome was seen; the pilot
looked only at whether prerequisites matter and whether the habitat runs out.

Upbringing: two groups spend a day with different pairs of subjects, then live in
the same full habitat. Do their choices still differ after 6 days?
Individuality: subjects with no special upbringing. Does each one's own favourite
subject on days 3-4 predict its choices on days 7-8 better than others' do?
"""
import json
import random
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from ace.mind import Mind
from ace.world import SkillWorld

DAY = 86400
BRANCHES = SkillWorld.BRANCHES
NURSERY = {"A": BRANCHES[:2], "B": BRANCHES[2:]}
CONDITIONS = {"separate": (0.0, None), "separate+forgetting": (0.0, 2),
              "building": (0.6, None), "building+forgetting": (0.6, 2)}
N = 16


def make(condition, seed):
    build, forget = CONDITIONS[condition]
    # One shared world per condition, so differences can only come from the subject.
    m = Mind(seed=seed, world=SkillWorld("lasting", build),
             config={"forget_days": forget, "retry_hours": 12})
    m.world.rng = random.Random(f"observations-{seed}")
    return m


def live(m, days, log):
    """Run, and return the share of activities going to each subject."""
    start = len(log)
    m.run(int(days * DAY))
    c = Counter(g.split("-")[0] for g in log[start:] if g and g != "rest")
    total = sum(c[b] for b in BRANCHES) or 1
    return [c[b] / total for b in BRANCHES]


def logged(m):
    log = []
    m.bus.subscribe("decision", lambda s: log.append(s.data["goal"]))
    return log


def knowledge(m):
    """1 = every fact known, 0 = no better than a blank mind (which errs by 0.25)."""
    items = m.world.available
    errs = [abs(m.perception.recall_fact(i, f)[0] - v)
            for i in items for f, v in enumerate(m.world.hidden[i])]
    return 1 - sum(errs) / len(errs) / 0.25


def raised(args):
    condition, group, seed = args
    m = make(condition, f"raised-{group}-{seed}")
    log, everything = logged(m), m.world.available
    m.world.available = [i for i in everything if i.split("-")[0] in NURSERY[group]]
    m.run(DAY)
    m.world.available = everything
    first = live(m, 0.5, log)
    live(m, 5.5, log)
    return first, live(m, 0.5, log), knowledge(m)


def free(args):
    condition, seed = args
    m = make(condition, f"free-{seed}")
    log = logged(m)
    live(m, 2, log)
    early = live(m, 2, log)
    live(m, 2, log)
    return early, live(m, 2, log)


def distance(a, b):
    return sum(abs(x - y) for x, y in zip(a, b)) / 2


def mean(xs):
    return sum(xs) / len(xs)


def group_test(dists, labels, rounds=2000):
    n = len(dists)
    d = [[distance(a, b) for b in dists] for a in dists]
    pairs = [(i, j) for i in range(n) for j in range(i)]

    def gap(lab):
        between = [d[i][j] for i, j in pairs if lab[i] != lab[j]]
        within = [d[i][j] for i, j in pairs if lab[i] == lab[j]]
        return mean(between), mean(within)
    b, w = gap(labels)
    rng, hits = random.Random(0), 0
    for _ in range(rounds):
        pb, pw = gap(rng.sample(labels, n))
        hits += pb - pw >= b - w
    return {"between": round(b, 3), "within": round(w, 3), "p": round((hits + 1) / (rounds + 1), 4)}


def self_test(early, late, rounds=5000):
    n = len(early)
    d = [[distance(e, l) for e in early] for l in late]
    own = sum(d[i][i] for i in range(n))
    rng = random.Random(0)
    hits = sum(sum(d[i][j] for i, j in enumerate(rng.sample(range(n), n))) <= own
               for _ in range(rounds))
    others = mean([d[i][j] for i in range(n) for j in range(n) if i != j])
    return {"distance_to_own_past": round(own / n, 3), "distance_to_others_past": round(others, 3),
            "favourite_share": round(mean([max(l) for l in late]), 3),
            "p": round((hits + 1) / (rounds + 1), 4)}


def main(n=N):
    out = {"n_per_group": n}
    with ProcessPoolExecutor() as pool:
        r = [(c, g, s) for c in CONDITIONS for g in "AB" for s in range(n)]
        f = [(c, s) for c in CONDITIONS for s in range(n)]
        raised_out, free_out = pool.map(raised, r), pool.map(free, f)
        raised_out, free_out = dict(zip(r, raised_out)), dict(zip(f, free_out))
    for c in CONDITIONS:
        keys = [k for k in r if k[0] == c]
        labels = [k[1] for k in keys]
        lives = [free_out[k] for k in f if k[0] == c]
        out[c] = {
            "upbringing_at_release": group_test([raised_out[k][0] for k in keys], labels),
            "upbringing_after_6_days": group_test([raised_out[k][1] for k in keys], labels),
            "knowledge_at_end": round(mean([raised_out[k][2] for k in keys]), 3),
            "individuality": self_test([x[0] for x in lives], [x[1] for x in lives])}
    return out


if __name__ == "__main__":
    res = main(int(sys.argv[1]) if len(sys.argv) > 1 else N)
    Path("data").mkdir(exist_ok=True)
    Path("data/lasting.json").write_text(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
