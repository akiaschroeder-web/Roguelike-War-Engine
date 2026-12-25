"""Event bus. Every signal records which earlier signals caused it."""
from collections import defaultdict
from dataclasses import asdict, dataclass, field


@dataclass
class Signal:
    id: int
    t: float
    source: str
    kind: str
    data: dict = field(default_factory=dict)
    causes: list = field(default_factory=list)
    salience: float = 0.0

    def as_dict(self):
        return asdict(self)


class Bus:
    def __init__(self, clock, sink=None):
        self.clock, self.sink = clock, sink
        self.next_id = 1
        self.handlers = defaultdict(list)

    def subscribe(self, kind, handler):
        self.handlers[kind].append(handler)

    def publish(self, source, kind, data=None, causes=(), salience=0.0):
        s = Signal(self.next_id, self.clock(), source, kind, data or {},
                   [c for c in causes if c], salience)
        self.next_id += 1
        if self.sink:
            self.sink(s)
        for handler in self.handlers[kind]:
            handler(s)
        return s
