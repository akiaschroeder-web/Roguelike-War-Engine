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

# Observations, v0.2: skills that build on each other

**Question.** What would make early experience matter permanently?
**Answer so far.** Neither stacked skills nor forgetting does.

From `python -m experiments.lasting` (about 15 minutes on 4 cores), 16 subjects per
group. Measures were fixed before seeing outcomes. The habitat has four equally hard
subjects of 12 levels each. Subjects spent a day with two of them, then lived with all
four. Distances compare how activities were split between the four.

| Condition | At release: between / within | After 6 days: between / within | Own past v others' past (p) |
|---|---|---|---|
| Separate skills | 0.14 / 0.12 | 0.032 / 0.028 | 0.29 |
| Separate, with forgetting | 0.26 / 0.11 | 0.065 / 0.058 | 0.44 |
| Skills that build | 0.73 / 0.05 | 0.041 / 0.036 | 0.10 |
| Build, with forgetting | 0.73 / 0.05 | 0.061 / 0.054 | 0.04 |

- Building made the immediate effect of upbringing five times larger, then it washed out.
  The gaps left after 6 days are detectable (p < 0.005) but under 0.01: too small to matter.
- No individuality. Favourite subjects took 26-28% of activities, where 25% is a perfectly
  even split. The one p of 0.04 is one of four tests and does not survive correction.
- Follow-up check, 8 subjects per condition: where skills build, only 13-14% of choices at
  release went to the subjects they grew up with (50% would be even). They rush to catch up.

**Interpretation (not tested).** The only drive rewards learning progress, which is easiest
where a mind knows least. That pulls every life towards being well rounded, whatever its
past. If so, a lasting identity needs something that makes a mind value what it already is.

**Limits.** One habitat, one forgetting rate, one mix strength, one drive. How facts combine
between levels is given, not learned. Only choices were compared, not what subjects know.

# Observations, v0.3: attachment

**Question.** Does attachment make early experience last, beyond what it directly rewards?
**Answer.** No. It produced passing phases, not lasting identity.

Bonds to particular activities start empty, grow from satisfying episodes and fade over
about two days. From `python -m experiments.attachment` (about 15 minutes), 16 subjects per
group, in the habitat of building skills with forgetting. The design was committed before
the run. Success meant a gap of at least 0.05 with p < 0.0167 on a new wing of unseen
material that no bond can point to.

| Attachment | New wing: between / within (p) | Old habitat: between / within (p) |
|---|---|---|
| None | 0.038 / 0.036 (0.04) | 0.061 / 0.054 (0.005) |
| Moderate | 0.055 / 0.050 (0.015) | 0.086 / 0.077 (0.005) |
| Strong | 0.150 / 0.145 (0.13) | 0.255 / 0.245 (0.14) |

- **The primary test failed in every version.** The largest new-wing gap is 0.005. Upbringing
  did not last even in the old habitat, where bonds are rewarded directly.
- **Erasing bonds** left new-wing choices exactly unchanged, confirming that old bonds
  cannot reach the new material.
- **Strong attachment made individuals differ from each other** about four times as much, but not
  in line with their own earlier favourites (days 3-4 v 7-8: p = 0.63).

## Phases (exploratory)

`python -m experiments.phases`, 16 fresh subjects per version. How much closer a day's
choices are to the subject's own earlier day than to other subjects':

| Days apart | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| No attachment | 0.019 | 0.010 | 0.006 | 0.007 | 0.006 |
| Strong attachment | 0.086 | 0.047 | 0.019 | -0.005 | 0.001 |

With strong attachment a favourite clearly carries over to the next day and is gone by about
the fourth. Comparisons at longer gaps rest on only one to three pairs of days.

**Interpretation (not tested).** Bonds feed on satisfaction, and satisfaction comes only from
learning progress. Mastering something ends the satisfaction, the bond fades, and a new one
forms elsewhere. The length of a phase may simply reflect the two-day fade we chose.

**Limits.** One fade rate, one growth rate, one habitat. A bond that never faded would last,
but only because we made it permanent.

## Next question

Every internal quantity so far returns to neutral. Could experience change the *settings*
themselves, such as how strongly novelty, competence or attachment pulls? Temperament that
adapts slowly might outlast any one interest. The new-wing test applies unchanged.
