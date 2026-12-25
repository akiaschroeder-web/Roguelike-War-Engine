"""SQLite persistence: every signal, plus full snapshots."""
import json
import sqlite3
from pathlib import Path


class Store:
    def __init__(self, path):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(path)
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, t REAL, source TEXT,
                kind TEXT, data TEXT, causes TEXT, salience REAL);
            CREATE INDEX IF NOT EXISTS by_kind ON events(kind, id);
            CREATE TABLE IF NOT EXISTS snapshots(t REAL PRIMARY KEY, state TEXT);""")

    def sink(self, s):
        # Raw observations are frequent and are summarised by episodes.
        if s.kind != "observation":
            self.db.execute("INSERT INTO events VALUES(?,?,?,?,?,?,?)", (
                s.id, s.t, s.source, s.kind, json.dumps(s.data), json.dumps(s.causes), s.salience))

    def save(self, mind):
        self.db.execute("INSERT OR REPLACE INTO snapshots VALUES(?,?)", (mind.t, mind.snapshot()))
        self.db.commit()

    def latest(self):
        """Latest snapshot. Drops events after it, left by an interrupted run."""
        row = self.db.execute("SELECT state FROM snapshots ORDER BY t DESC LIMIT 1").fetchone()
        if row:
            self.db.execute("DELETE FROM events WHERE id >= ?", (json.loads(row[0])["next_id"],))
        else:
            self.db.execute("DELETE FROM events")
        self.db.commit()
        return row and row[0]

    def event(self, id):
        r = self.db.execute("SELECT * FROM events WHERE id=?", (id,)).fetchone()
        return r and self._row(r)

    def events(self, kind):
        return [self._row(r) for r in self.db.execute(
            "SELECT * FROM events WHERE kind=? ORDER BY id", (kind,))]

    @staticmethod
    def _row(r):
        return dict(zip(("id", "t", "source", "kind", "data", "causes", "salience"),
                        (*r[:4], json.loads(r[4]), json.loads(r[5]), r[6])))
