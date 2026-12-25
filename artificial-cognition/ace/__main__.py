"""Command line: run, why, dashboard."""
import argparse
import time

from .dashboard import render, stamp
from .mind import TICK, Mind
from .reasoning import ClaudeReasoner, RuleReasoner
from .store import Store
from .world import SkillWorld


def describe(e):
    d = e["data"]
    text = {
        "decision": lambda: f"chose {d['goal']} ({d['why']})",
        "workspace": lambda: f"attention held {', '.join(d['contents'])}",
        "urge": lambda: f"urge toward {d['goal']}, strength {e['salience']:.2f}",
        "episode": lambda: f"remembered {d['item']}, satisfaction {d['satisfaction']:.2f}",
        "recall": lambda: f"spontaneously recalled {d['item']}",
        "state": lambda: "felt state " + ", ".join(f"{k} {v:.2f}" for k, v in d.items()),
    }[e["kind"]]()
    return f"#{e['id']} [{stamp(e['t'])}] {text}"


def trace(store, id, depth, indent=0):
    e = store.event(id)
    if not e:
        return
    print("  " * indent + describe(e))
    if depth:
        causes = e["causes"]
        if e["kind"] == "workspace":  # follow the urge that won, not all of them
            goal = trace.goal
            causes = [c for c in causes if store.event(c)["data"]["goal"] == goal] or causes
        if e["kind"] == "decision":
            trace.goal = e["data"]["goal"]
        for c in causes:
            trace(store, c, depth - 1, indent + 1)


def main():
    p = argparse.ArgumentParser(prog="ace")
    p.add_argument("--db", default="data/ace-001.db")
    sub = p.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run", help="run, resuming from the last snapshot")
    r.add_argument("--hours", type=float, default=24)
    r.add_argument("--seed", type=int, default=1, help="used only for a new subject")
    r.add_argument("--habitat", choices=["objects", "skills"], default="objects",
                   help="used only for a new subject; skills = v0.2")
    r.add_argument("--realtime", action="store_true")
    r.add_argument("--claude", action="store_true", help="let Claude settle close decisions")
    r.add_argument("--max-calls", type=int, default=50)
    w = sub.add_parser("why", help="trace the causes of a decision")
    w.add_argument("id", type=int, nargs="?", help="default: the latest decision")
    w.add_argument("--depth", type=int, default=6)
    d = sub.add_parser("dashboard", help="write an HTML report")
    d.add_argument("--out", default="data/dashboard.html")
    a = p.parse_args()
    store = Store(a.db)

    if a.cmd == "run":
        reasoner = ClaudeReasoner(max_calls=a.max_calls) if a.claude else RuleReasoner()
        saved = store.latest()
        if saved:
            m = Mind.restore(saved, reasoner=reasoner, sink=store.sink)
        elif a.habitat == "skills":
            m = Mind(seed=a.seed, world=SkillWorld(a.seed), reasoner=reasoner, sink=store.sink,
                     config={"forget_days": 2, "retry_hours": 12})
        else:
            m = Mind(seed=a.seed, reasoner=reasoner, sink=store.sink)
        end = m.t + a.hours * 3600
        try:
            while m.t < end:
                m.step()
                if m.t % 1800 == 0:
                    store.save(m)
                if a.realtime:
                    time.sleep(TICK)
        except KeyboardInterrupt:
            pass
        store.save(m)
        print(f"Age {stamp(m.t)}. State: "
              + ", ".join(f"{k} {v:.2f}" for k, v in m.homeostasis.s.items()))
    elif a.cmd == "why":
        id = a.id or max((e["id"] for e in store.events("decision")), default=None)
        if not id or not store.event(id):
            p.error("no such event; run the subject first")
        trace.goal = None
        trace(store, id, a.depth)
    else:
        render(store, a.out)
        print(a.out)


main()
