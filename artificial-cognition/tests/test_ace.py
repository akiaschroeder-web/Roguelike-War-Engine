import json
import random
from types import SimpleNamespace

from ace.mind import Mind
from ace.reasoning import ClaudeReasoner
from ace.store import Store
from ace.world import SkillWorld


def log(mind):
    out = []
    mind.bus.subscribe("decision", lambda s: out.append((s.t, s.data["goal"])))
    return out


def test_same_seed_same_life():
    a, b = Mind(seed=3), Mind(seed=3)
    la, lb = log(a), log(b)
    a.run(20000), b.run(20000)
    assert la and la == lb


def test_snapshot_resumes_exactly_even_mid_action():
    a = Mind(seed=4).run(20035)
    assert a.action
    b = Mind.restore(a.snapshot())
    la, lb = log(a), log(b)
    a.run(20000), b.run(20000)
    assert la == lb and a.snapshot() == b.snapshot()


def test_state_stays_in_range():
    m = Mind(seed=5)
    for _ in range(20000):
        m.step()
        assert all(0 <= v <= 1 for v in m.homeostasis.s.values())


def test_no_motivation_no_behaviour():
    m = Mind(seed=1, ablate=["motivation"])
    l = log(m)
    m.run(20000)
    assert not l


def test_every_cause_is_logged_and_earlier(tmp_path):
    store = Store(tmp_path / "x.db")
    m = Mind(seed=2, sink=store.sink).run(40000)
    store.save(m)
    rows = [(r[0], json.loads(r[1])) for r in store.db.execute("SELECT id, causes FROM events")]
    ids = {i for i, _ in rows}
    assert all(c in ids and c < i for i, causes in rows for c in causes)
    # A decision can be traced back to a past experience.
    seen, todo = set(), [store.events("decision")[-1]["id"]]
    while todo:
        e = store.event(todo.pop())
        if e["id"] not in seen:
            seen.add(e["id"])
            todo += e["causes"]
    assert any(store.event(i)["kind"] == "episode" for i in seen)


def test_resume_discards_events_after_last_snapshot(tmp_path):
    store = Store(tmp_path / "x.db")
    m = Mind(seed=2, sink=store.sink).run(1800)
    store.save(m)
    m.run(600)  # "crash" before the next save
    Mind.restore(store.latest(), sink=store.sink).run(600)  # would clash on ids otherwise


CONTENTS = [{"goal": "star_atlas", "expected": .2, "times_tried": 1, "urge": .30},
            {"goal": "music_box", "expected": .2, "times_tried": 1, "urge": .29}]


class FakeClient:
    def __init__(self, option, stop="end_turn"):
        self.messages, self.option, self.stop, self.calls = self, option, stop, []

    def parse(self, **kw):
        self.calls.append(kw)
        out = kw["output_format"](option=self.option, reason="r")
        return SimpleNamespace(stop_reason=self.stop, parsed_output=out)


def decide(client, contents=CONTENTS, **kw):
    r = ClaudeReasoner(client=client, **kw)
    return r.decide(contents, {"load": .1}, ["star_atlas"], random.Random(0))


def test_claude_sees_only_anonymous_options():
    c = FakeClient("option-1")
    goal, why = decide(c)
    assert goal in ("star_atlas", "music_box") and why.startswith("claude")
    sent = str(c.calls[0])
    assert "star_atlas" not in sent and "music_box" not in sent


def test_claude_can_decline():
    assert decide(FakeClient("none"))[0] is None


def test_unusable_replies_and_budget_fall_back_to_the_rule():
    assert decide(FakeClient("option-9"))[1].startswith("rule")
    assert decide(FakeClient("option-1", stop="refusal"))[1].startswith("rule")
    c = FakeClient("option-1")
    assert "budget" in decide(c, max_calls=0)[1] and not c.calls


def test_clear_winner_does_not_call_claude():
    c = FakeClient("option-1")
    decide(c, [CONTENTS[0], {**CONTENTS[1], "urge": .1}])
    assert not c.calls


def skilled(seed, **config):
    return Mind(seed=seed, world=SkillWorld(1), config={"retry_hours": 12, **config})


def test_skills_life_resumes_exactly():
    a = skilled(6, forget_days=2).run(20035)
    b = Mind.restore(a.snapshot())
    assert b.config == a.config and b.world.kind == "skills"
    a.run(20000), b.run(20000)
    assert a.snapshot() == b.snapshot()


def study(mind, item, minutes=60):
    mind.action = {"n": 0, "progress": 0.0, "error": 0.0}
    for _ in range(minutes * 12):
        mind.t += 5
        mind.perception.observe(item)
    return mind.perception.s["err"][item][0]


def test_basics_make_the_next_level_learnable():
    ready, unready = skilled(1), skilled(1)
    study(ready, "music-1", 240)
    assert study(ready, "music-2", 240) < 0.7 * study(unready, "music-2", 240)


def test_unused_facts_fade_and_using_a_basic_refreshes_it():
    m = skilled(1, forget_days=1)
    m.perception.s["pred"]["music-1"] = {str(f): (1.0, 1, 0) for f in range(200)}
    m.t = 86400
    assert 0.6 < m.perception.recall_fact("music-1", 0)[0] < 0.75
    study(m, "music-2", 5)
    assert any(used > 0 for _, _, used in m.perception.s["pred"]["music-1"].values())
    keep = skilled(1)
    keep.perception.s["pred"]["music-1"] = {"0": (1.0, 1, 0)}
    keep.t = 86400
    assert keep.perception.recall_fact("music-1", 0)[0] == 1.0


def test_bonds_start_empty_grow_from_satisfaction_and_fade():
    m = skilled(1, attachment=0.3)
    assert m.attachment.pull("music-1") == 0
    m.bus.publish("memory", "episode", {"item": "music-1", "satisfaction": 0.5})
    m.bus.publish("memory", "episode", {"item": "logic-1", "satisfaction": -0.5})
    grown = m.attachment.pull("music-1")
    assert grown > 0 and m.attachment.pull("logic-1") == 0
    m.attachment.fade(5 * 86400)
    assert m.attachment.pull("music-1") < 0.1 * grown


def test_new_wing_is_unseen_and_builds_on_old_levels():
    m = skilled(1, attachment=0.3).run(20000)
    m.world.open_wing()
    assert not set(m.world.available) & {*m.perception.s["pred"], *m.attachment.s["bonds"]}
    assert m.world.parent("music-4new") == "music-3"
    m.run(5000)


def test_older_snapshots_still_load():
    d = json.loads(Mind(seed=1).run(5000).snapshot())
    del d["modules"]["attachment"], d["config"]
    Mind.restore(json.dumps(d)).run(5000)
