"""Does attachment make early experience last, beyond what it directly rewards?

Run from artificial-cognition/:  python -m experiments.attachment

Fixed before any outcome was seen (the pilot looked only at the size of bonds):
Primary: after a day's upbringing and 6 shared days, a new wing opens and only its
unseen material is available. Bonds are to particular activities, so none can point
there. Success = groups differ by at least 0.05 more than individuals within a group,
with p < 0.0167 (three versions tested).
Secondary: the same in the old habitat (which bonds do reward directly), both again
with bonds erased, and individuality without any special upbringing.
"""
import json
import random
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from ace.mind import Mind
from ace.world import SkillWorld

from .lasting import DAY, NURSERY, group_test, live, logged, mean, self_test

VERSIONS = {"none": 0.0, "moderate": 0.3, "strong": 0.6}
N = 16


def make(version, seed):
    m = Mind(seed=seed, world=SkillWorld("lasting", 0.6), config={
        "forget_days": 2, "retry_hours": 12, "attachment": VERSIONS[version]})
    m.world.rng = random.Random(f"observations-{seed}")
    return m


def probe(snapshot, wing, wipe):
    m = Mind.restore(snapshot)
    if wipe:
        m.attachment.s = m.attachment.fresh()
    if wing:
        m.world.open_wing()
    return live(m, 0.5, logged(m))


def raised(args):
    version, group, seed = args
    m = make(version, f"raised-{group}-{seed}")
    everything = m.world.available
    m.world.available = [i for i in everything if i.split("-")[0] in NURSERY[group]]
    m.run(DAY)
    m.world.available = everything
    m.run(6 * DAY)
    s = m.snapshot()
    return {"new_wing": probe(s, True, False), "old_habitat": probe(s, False, False),
            "new_wing_bonds_erased": probe(s, True, True),
            "old_habitat_bonds_erased": probe(s, False, True)}


def free(args):
    version, seed = args
    m = make(version, f"free-{seed}")
    log = logged(m)
    m.run(2 * DAY)
    early = live(m, 2, log)
    m.run(2 * DAY)
    late = live(m, 2, log)
    return early, late, probe(m.snapshot(), True, False)


def main(n=N):
    out = {"n_per_group": n}
    r = [(v, g, s) for v in VERSIONS for g in "AB" for s in range(n)]
    f = [(v, s) for v in VERSIONS for s in range(n)]
    with ProcessPoolExecutor() as pool:
        a, b = pool.map(raised, r), pool.map(free, f)
        a, b = dict(zip(r, a)), dict(zip(f, b))
    for v in VERSIONS:
        keys = [k for k in r if k[0] == v]
        lives = [b[k] for k in f if k[0] == v]
        out[v] = {p: group_test([a[k][p] for k in keys], [k[1] for k in keys]) for p in a[keys[0]]}
        for p, t in out[v].items():
            t["own_nursery_share"] = round(mean(
                [sum(a[k][p][:2] if k[1] == "A" else a[k][p][2:]) for k in keys]), 3)
        out[v]["individuality_old_habitat"] = self_test([x[0] for x in lives], [x[1] for x in lives])
        out[v]["individuality_new_wing"] = self_test([x[0] for x in lives], [x[2] for x in lives])
    return out


if __name__ == "__main__":
    res = main(int(sys.argv[1]) if len(sys.argv) > 1 else N)
    Path("data").mkdir(exist_ok=True)
    Path("data/attachment.json").write_text(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
