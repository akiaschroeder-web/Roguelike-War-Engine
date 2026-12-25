"""Replaceable reasoners. Each picks one goal from working memory, or None."""
import math


class RuleReasoner:
    """Default. Contains no language model, so it imports no outside personality."""
    name = "rule"

    def decide(self, contents, drives, recent, rng):
        weights = [math.exp(c["urge"] / 0.06) for c in contents]
        return rng.choices(contents, weights)[0]["goal"], "weighted by urge"


class RandomReasoner:
    """Control: ignores the strength of urges."""
    name = "random"

    def decide(self, contents, drives, recent, rng):
        return rng.choice(contents)["goal"], "random"


PROMPT = """You are the decision component of a larger control system.
Pick the option the system should act on next, using only the numbers given.
Option labels are arbitrary. Return "none" if no option is worth acting on."""


class ClaudeReasoner:
    """Optional. Uses Claude only when the leading urges are close.

    Options are relabelled and shuffled on every call so that the model's own
    associations with the objects cannot masquerade as the subject's preferences.
    Failures fall back to the rule reasoner and are named in the decision log. We
    never fall back to another model, which would confound the experiment.
    """
    name = "claude"

    def __init__(self, model="claude-opus-5-6", max_calls=50, margin=0.05, client=None):
        if client is None:
            import anthropic
            client = anthropic.Anthropic()
        self.client, self.model = client, model
        self.calls_left, self.margin = max_calls, margin
        self.rule = RuleReasoner()

    def decide(self, contents, drives, recent, rng):
        ranked = sorted((c["urge"] for c in contents), reverse=True)
        if len(ranked) < 2 or ranked[0] - ranked[1] > self.margin:
            return self._rule("no conflict", contents, drives, recent, rng)
        if self.calls_left <= 0:
            return self._rule("call budget spent", contents, drives, recent, rng)
        self.calls_left -= 1

        import json

        import anthropic
        from pydantic import BaseModel, ValidationError

        class Choice(BaseModel):
            option: str
            reason: str

        shuffled = rng.sample(contents, len(contents))
        labels = {f"option-{i + 1}": c["goal"] for i, c in enumerate(shuffled)}
        by_goal = {g: l for l, g in labels.items()}
        payload = {
            "internal_state": {k: round(v, 3) for k, v in drives.items()},
            "options": [{"label": l, "urge": c["urge"], "expected_value": c["expected"],
                         "times_tried": c["times_tried"]} for l, c in zip(labels, shuffled)],
            "recent_choices": [by_goal.get(g, "other") for g in recent],
        }
        try:
            r = self.client.messages.parse(
                model=self.model, max_tokens=16000, system=PROMPT,
                output_config={"effort": "low"}, output_format=Choice,
                messages=[{"role": "user", "content": json.dumps(payload)}])
        except (anthropic.APIError, ValidationError, ValueError) as e:
            return self._rule(f"claude failed: {type(e).__name__}", contents, drives, recent, rng)
        choice = r.parsed_output if r.stop_reason == "end_turn" else None
        if choice is None or choice.option not in {*labels, "none"}:
            return self._rule(f"unusable reply: {r.stop_reason}", contents, drives, recent, rng)
        return labels.get(choice.option), f"claude: {choice.reason}"

    def _rule(self, why, *args):
        goal, _ = self.rule.decide(*args)
        return goal, f"rule ({why})"
