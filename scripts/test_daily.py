import json
import tempfile
import unittest
from pathlib import Path
from daily import archive


class Daily(unittest.TestCase):
    def test_midnight_and_repeat(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            rows = [dict(time='2026-07-01T21:59:00Z', data={}),
                    dict(time='2026-07-01T22:00:00Z', data={})]
            archive(folder, rows[0], rows[:1])
            for _ in range(2):
                result = archive(folder, rows[1], rows)
            self.assertEqual(result.name, '2026-07-02.json')
            self.assertEqual(json.loads(result.read_text())['history'], rows[1:])
            self.assertEqual(json.loads((folder/'index.json').read_text()), ['2026-07-02','2026-07-01'])
            with self.assertRaises(ValueError):
                archive(folder, rows[0], rows)
