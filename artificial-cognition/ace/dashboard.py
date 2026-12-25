"""Static HTML report. Reads the log only; it never asks the mind about itself."""
import json
from collections import Counter
from pathlib import Path

DRIVES = ("novelty", "load", "familiarity", "uncertainty", "satisfaction")


def stamp(t):
    t = int(t)
    return f"{t // 86400}d {t // 3600 % 24:02}:{t // 60 % 60:02}:{t % 60:02}"


def group(goal):
    """In the skills habitat, 'music-3' counts towards 'music'."""
    return goal.split("-")[0]


def render(store, out):
    decisions, states, episodes = (store.events(k) for k in ("decision", "state", "episode"))
    if not decisions:
        raise SystemExit("nothing recorded yet; run the subject first")
    last = max(states[-1]["t"], decisions[-1]["t"])
    acts = [d for d in decisions if d["data"]["goal"] not in (None, "rest")]
    # Average each drive into evenly spaced buckets.
    n = 96
    buckets = [[] for _ in range(n)]
    for s in states:
        buckets[min(n - 1, int(s["t"] / last * n))].append(s["data"])
    series = [{"t": stamp((i + 0.5) * last / n), "v": [sum(d[k] for d in b) / len(b) for k in DRIVES]}
              for i, b in enumerate(buckets) if b]
    days = int(last // 86400) + 1
    by_day = [Counter() for _ in range(days)]
    for d in acts:
        by_day[int(d["t"] // 86400)][group(d["data"]["goal"])] += 1
    items = [k for k, _ in Counter(group(d["data"]["goal"]) for d in acts).most_common()]
    data = {
        "drives": DRIVES, "series": series, "items": items,
        "days": [[c[i] / max(1, sum(c.values())) for i in items] for c in by_day],
        "counts": [[c[i] for i in items] for c in by_day],
        "stats": [["Elapsed existence", stamp(last)], ["Episodes recorded", f"{len(episodes):,}"],
                  ["Self-initiated activities", f"{len(acts):,}"],
                  ["Rests taken", f"{sum(d['data']['goal'] == 'rest' for d in decisions):,}"]],
        "recent": [[stamp(d["t"]), d["id"], d["data"]["goal"] or "nothing", d["data"]["why"]]
                   for d in decisions[-12:][::-1]],
    }
    html = Path(__file__).with_name("dashboard.html").read_text()
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_text(html.replace("/*DATA*/null", json.dumps(data).replace("<", "\\u003c")))
