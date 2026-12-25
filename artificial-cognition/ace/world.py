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
        return f, min(1.0, max(0.0, x))

    def dump(self):
        r = self.rng.getstate()
        return {"rng": [r[0], list(r[1]), r[2]], "available": list(self.available),
                "hidden": self.hidden, "touched": self.touched}

    def load(self, d):
        r = d["rng"]
        self.rng.setstate((r[0], tuple(r[1]), r[2]))
        self.available, self.hidden, self.touched = d["available"], d["hidden"], d["touched"]
