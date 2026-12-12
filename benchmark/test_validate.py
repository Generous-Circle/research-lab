import csv
import tempfile
import unittest
from pathlib import Path

from validate import A_COLS, Q_COLS, human_scores, round_half_up, validate

HERE = Path(__file__).parent


def write(path, cols, rows):
    with open(path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(cols)
        w.writerows(rows)


class Validate(unittest.TestCase):
    def test_filler_variants_are_valid(self):
        with tempfile.TemporaryDirectory() as d:
            q, a = Path(d) / "q.csv", Path(d) / "a.csv"
            write(q, Q_COLS, [["q1", "execution", "r", "question", "rubric", "reference"]])
            write(a, A_COLS, [
                ["A1", "C1", "q1", "original", "", "Original", "3", "3", "2"],
                ["A2", "C1", "q1", "filler_added", "A1", "Um, original", "", "", ""],
                ["A3", "C1", "q1", "filler_added_5", "A1", "Um, original", "", "", ""],
                ["A4", "C1", "q1", "filler_added_10", "A1", "Um, uh, original", "", "", ""],
            ])
            errors, counts = validate(q, a)
            self.assertEqual(errors, [])
            self.assertEqual(counts, {"questions": 1, "originals": 1, "variants": 3})
            self.assertEqual(human_scores(a), {"A1": 3, "A2": 3, "A3": 3, "A4": 3})

    def test_rounding_matches_the_sheet(self):
        self.assertEqual([round_half_up(x) for x in (2.43, 2.67, 2.5, 3.33, 1.67)], [2, 3, 3, 3, 2])

    def test_catches_problems(self):
        with tempfile.TemporaryDirectory() as d:
            q, a = Path(d) / "q.csv", Path(d) / "a.csv"
            write(q, Q_COLS, [["q1", "execution", "r", "t", "rub", "ref"]])
            write(a, A_COLS, [
                ["A1", "C1", "q1", "original", "", "mail me at x@y.com", "3", "3", "9"],
                ["A1", "C1", "q1", "jargon_added", "NOPE", "text", "3", "", ""],
                ["A3", "C1", "q9", "weird", "", "text", "", "", ""],
            ])
            errors, _ = validate(q, a)
        text = "\n".join(errors)
        for needle in ("email", "0 to 5", "duplicate answer_ref", "not found", "no ratings", "not in the questions file", "unknown variant_type"):
            self.assertIn(needle, text)


if __name__ == "__main__":
    unittest.main()
