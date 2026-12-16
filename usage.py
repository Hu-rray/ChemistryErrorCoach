"""TAMU-reported counts. Persist a single aggregate, with no prompts or identities."""
from contextvars import ContextVar
from contextlib import closing
from pathlib import Path
import math
import sqlite3

DATABASE = Path(__file__).with_name("coach-usage.sqlite3")
current = ContextVar("current", default=None)
COLUMNS = ("calls", "input", "output", "missing")

def count(value):
    return value if type(value) is int and value >= 0 else None

def parse_usage(data):
    data = data if isinstance(data, dict) else {}
    inp, out = count(data.get("input_tokens")), count(data.get("output_tokens"))
    return dict(calls=1, input=inp or 0, output=out or 0,
                missing=int(inp is None or out is None))

def aggregate(delta=None):
    with closing(sqlite3.connect(DATABASE,timeout=4)) as db, db:
        db.execute("""CREATE TABLE IF NOT EXISTS totals (
            id INTEGER PRIMARY KEY CHECK(id=1), calls INTEGER, input INTEGER,
            output INTEGER, missing INTEGER)""")
        if delta is not None:
            db.execute("""INSERT INTO totals VALUES (1,:calls,:input,:output,:missing)
                ON CONFLICT(id) DO UPDATE SET calls=calls+:calls, input=input+:input,
                output=output+:output, missing=missing+:missing""", delta)
        row = db.execute("SELECT calls,input,output,missing FROM totals WHERE id=1").fetchone()
        return dict(zip(COLUMNS,row or (0,0,0,0)))

def record(data):
    delta = parse_usage(data)
    try:
        totals = aggregate(delta)
    except sqlite3.Error:
        totals = None  # A locked counter must not discard a student response.
    current.set({"request":delta, "app":totals})

def public_billing(raw):
    # Never expose billing group identifiers, credentials or unrecognized fields.
    if not isinstance(raw,dict):
        return {}
    result = {}
    for name in ("tokens_in","tokens_out","monthly_tokens_in","monthly_tokens_out"):
        result[name] = count(raw.get(name))
    for name in ("budget","usage","remaining","monthly_total"):
        value=raw.get(name)
        result[name]=value if type(value) in (int,float) and math.isfinite(value) else None
    return result

