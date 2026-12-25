"""Exploratory follow-up to experiments/attachment.py: passing phases or personality?

Uses fresh subjects. For each gap in days, is a subject's day closer to its own
earlier day than to other subjects' same earlier day?
Run from artificial-cognition/:  python -m experiments.phases
"""
from concurrent.futures import ProcessPoolExecutor

from .attachment import make
from .lasting import live, logged, mean, self_test


def days(args):
    version, seed = args
    m = make(version, f"phases-{seed}")
    log = logged(m)
    return [live(m, 1, log) for _ in range(8)]


if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        for version in ("none", "strong"):
            lives = list(pool.map(days, [(version, s) for s in range(16)]))
            print(version, "favourite share per day",
                  round(mean([max(d) for l in lives for d in l[2:]]), 3))
            for gap in (1, 2, 3, 4, 5):
                t = [self_test([l[d] for l in lives], [l[d + gap] for l in lives], 1000)
                     for d in range(2, 8 - gap)]  # days 3-8; first two are settling in
                own = mean([x["distance_to_own_past"] for x in t])
                others = mean([x["distance_to_others_past"] for x in t])
                print(f"  gap {gap}d: own {own:.3f}  others {others:.3f}  closer by {others - own:+.3f}"
                      f"  p per pair {[round(x['p'], 3) for x in t]}")
