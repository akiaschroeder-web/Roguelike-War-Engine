"""The habitat: objects whose behaviour can be observed and, sometimes, learned.

Each object has hidden facets with values in [0, 1]. Engaging with it reveals
one facet at a time, plus noise. Names exist for the researchers' benefit; the
mind only ever uses them as opaque labels.
"""
import math
import random

# name: (facets, noise, drift per sqrt(hour))
ITEMS = {
    "star_atlas": (60, 0.02, 0.0),
    "field_guide": (60, 0.02, 0.0),
    "music_box": (40, 0.04, 0.0),
    "logic_puzzles": (40, 0.04, 0.0),
    "sketchbook": (40, 0.10, 0.0),
    "tide_pool": (30, 0.02, 0.08),     # keeps changing, so never fully learned
    "static_screen": (30, 0.45, 0.0),  # trap: always surprising, never learnable
    "wall_clock": (2, 0.0, 0.0),       # trap: trivially predictable
}


class World:
    kind = "objects"

    def __init__(self, seed=0):
        self.rng = random.Random(seed)
        self.available = list(ITEMS)
        self.hidden = {k: [self.rng.random() for _ in range(v[0])] for k, v in ITEMS.items()}
        self.touched = {k: [0.0] * v[0] for k, v in ITEMS.items()}

    def observe(self, item, t):
        n, noise, drift = ITEMS[item]
        f = self.rng.randrange(n)
        if drift:
            hours = (t - self.touched[item][f]) / 3600
            v = self.hidden[item][f] + self.rng.gauss(0, drift * math.sqrt(hours))
            self.hidden[item][f] = min(1.0, max(0.0, v))
            self.touched[item][f] = t
        x = self.hidden[item][f] + self.rng.gauss(0, noise)
        return {"facet": f, "x": min(1.0, max(0.0, x))}

    def dump(self):
        r = self.rng.getstate()
        return {"kind": self.kind, "rng": [r[0], list(r[1]), r[2]], "available": list(self.available),
                "hidden": self.hidden, "touched": self.touched}

    def load(self, d):
        r = d["rng"]
        self.rng.setstate((r[0], tuple(r[1]), r[2]))
        self.available, self.hidden, self.touched = d["available"], d["hidden"], d["touched"]


class SkillWorld:
    """Four equally hard subjects, each a ladder of levels.

    With `build` > 0, an observation at level k mixes a new fact with a fact from
    level k-1. Nothing is locked, but without the lower level the upper one looks
    mostly like noise. With `build` = 0 the levels are unrelated: the control.
    """
    kind = "skills"
    BRANCHES = ("music", "stars", "plants", "logic")
    LEVELS, FACETS, NOISE = 12, 200, 0.03

    def __init__(self, seed=0, build=0.6):
        self.rng, self.build = random.Random(seed), build
        self.available = [f"{b}-{k}" for b in self.BRANCHES for k in range(1, self.LEVELS + 1)]
        self.hidden = {i: [self.rng.random() for _ in range(self.FACETS)] for i in self.available}

    @staticmethod
    def parent(item):
        branch, level = item.removesuffix("new").split("-")
        return f"{branch}-{int(level) - 1}" if level != "1" else None

    def open_wing(self):
        """Unseen material in every subject, building on levels 1, 3 and 5."""
        new = [f"{b}-{k}new" for b in self.BRANCHES for k in (2, 4, 6)]
        rng = random.Random("new wing")
        self.hidden = {**self.hidden, **{i: [rng.random() for _ in range(self.FACETS)] for i in new}}
        self.available = new

    def observe(self, item, t):
        f = self.rng.randrange(self.FACETS)
        x, out = self.hidden[item][f], {"facet": f}
        parent = self.parent(item)
        if parent and self.build:
            g = self.rng.randrange(self.FACETS)
            x = self.build * self.hidden[parent][g] + (1 - self.build) * x
            out.update(parent=parent, parent_facet=g, mix=self.build)
        out["x"] = min(1.0, max(0.0, x + self.rng.gauss(0, self.NOISE)))
        return out

    def dump(self):
        r = self.rng.getstate()
        return {"kind": self.kind, "rng": [r[0], list(r[1]), r[2]], "build": self.build,
                "available": list(self.available), "hidden": self.hidden}

    def load(self, d):
        r = d["rng"]
        self.rng.setstate((r[0], tuple(r[1]), r[2]))
        self.available, self.hidden, self.build = d["available"], d["hidden"], d["build"]


WORLDS = {w.kind: w for w in (World, SkillWorld)}
