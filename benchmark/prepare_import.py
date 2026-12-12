#!/usr/bin/env python3
"""Validate a benchmark and emit a single operator-only SQL import on stdout."""
import argparse
import csv
import json
from pathlib import Path

from validate import A_COLS, Q_COLS, validate


def sql_argument(path: Path, columns: list[str]) -> str:
    with path.open(newline="", encoding="utf-8") as source:
        rows = [
            {key: row[key].strip() or None for key in columns}
            for row in csv.DictReader(source)
        ]
    encoded = json.dumps(rows, separators=(",", ":")).encode().hex()
    return f"convert_from(decode('{encoded}', 'hex'), 'UTF8')::jsonb"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("questions", type=Path)
    parser.add_argument("answers", type=Path)
    args = parser.parse_args()
    errors, counts = validate(args.questions, args.answers)
    if errors:
        parser.exit(1, "\n".join(errors) + "\n")
    if not all(counts.values()):
        parser.exit(1, "Expected questions, originals, and reworded variants.\n")
    questions = sql_argument(args.questions, Q_COLS)
    answers = sql_argument(args.answers, A_COLS)
    print(f"SELECT research.import_fixed_benchmark({questions}, {answers});")


if __name__ == "__main__":
    main()
