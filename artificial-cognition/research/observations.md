# Observations, v0.1

From `python -m experiments.milestone`, 16 subjects per group. "Distance" is how
different two subjects' activity choices are, from 0 (same) to 1 (no overlap).

## The milestone

**Finds something to do.** 379 self-started activities a day; 0 with motivation
disabled. This is expected by construction: it shows the loop works, no more.

**Uses its memory.** With episodic memory disabled, subjects spend 13% of activities
on a screen of pure static. Intact subjects spend 0%.

**Is changed by experience.** Copies of one newborn spent a day with different but
equally hard objects, then all got the same full habitat.

| At test | Distance between groups | Within a group | p |
|---|---|---|---|
| Intact | 0.57 | 0.07 | 0.001 |
| Episodes erased | 0.52 | 0.12 | 0.001 |
| Learned predictions erased | 0.66 | 0.19 | 0.001 |
| Both erased | 0.19 | 0.19 | 0.36 |
| Intact, after 3 shared days (exploratory) | 0.16 | 0.15 | 0.02 |

Either store carries the difference; without both it is gone. The direction is
satiation, not attachment: 0.3% of choices went to the subject's own nursery pair,
53% to the other group's. After three shared days the difference has almost vanished.

## Preferences without reward (exploratory)

After two days, learning stopped yielding reward. Choices still correlated better with
the subject's own past than with others' (0.56 v 0.45, p = 0.04; two days later 0.49 v
0.39, p = 0.02). Two tests, chosen after a first look at the data: a lead, not a finding.

## A flaw we caught

The first reward counted improvements in prediction but ignored setbacks. Random noise
then looked like endless small wins, and one subject chose the static screen up to 249
times a day. Reward is now signed. A striking "preference" can simply be a reward bug.

## Limits

- The drive to learn was chosen by us. What develops is where it leads, not the drive.
- Subjects tend towards the same favourite, so it reflects the world and design, not individuality.
- The habitat is exhausted in about a day; satisfaction then sits near zero.
- Avoided objects are almost never retried, so a bad first impression can last.
- The contribution of attention and of each internal variable has not been tested.
- Nothing here bears on subjective experience.

## Next question

What would make early experience matter permanently? Candidates: a habitat that keeps
growing, and skills that build on each other so that early choices open different paths.
