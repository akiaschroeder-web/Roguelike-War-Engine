# Artificial Cognition Experiment (v0.3)

A small mind-like program, ACE-001, that runs continuously in a simulated habitat.
It chooses its own activities, remembers them, and is changed by them. No language
model is needed. It is unrelated to the game in this repository.

Python 3.10+, no dependencies:

```
python -m ace run --hours 24     # resumes where it left off; simulated time
python -m ace dashboard          # writes data/dashboard.html
python -m ace why                # traces what caused the latest decision
python -m experiments.milestone  # v0.1 experiments, 2-3 minutes
python -m experiments.lasting    # v0.2 experiment, about 15 minutes
python -m experiments.attachment # v0.3 experiment, about 15 minutes
python -m pytest                 # tests; needs pytest, anthropic, pydantic
```

A new subject can live in the v0.2 habitat of stacked skills, with forgetting:
`python -m ace --db data/ace-002.db run --habitat skills`.

`run --realtime` runs at real speed. `run --claude` lets Claude settle close
decisions: it needs `pip install anthropic` and credentials
(`ant auth login`, or set `ANTHROPIC_API_KEY`;
ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart).
It costs money, is capped at 50 calls per run (`--max-calls`), and has only been
tested against a stand-in, never the live API.

## One cycle

Homeostasis and memory produce competing **urges**. **Attention** lets only the
strongest few into **working memory**. The **reasoner** picks one. Acting on it
yields observations; **perception** learns to predict them, and the outcome becomes
an **episode** that shapes later urges. Every signal records its causes.

## Rules

- Never tell the subject it is conscious, alive or emotional, and never assume either answer.
- Judge it by logs and controls, not by what it says about itself.
- Every new system needs an experiment in which removing it could show it does nothing.
- Keep researchers' hopes out of anything the subject reads.

Results and known limits: [research/observations.md](research/observations.md).
Not built yet: reflection, emotions, self-model, relationships, beliefs.
