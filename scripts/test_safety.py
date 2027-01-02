import datetime as dt
import io
import json
import re
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import collect
from daily import archive, compact
from sverige import police

ROOT = Path(__file__).resolve().parents[1]


def response(body, url='https://example.org/data'):
    reply = io.BytesIO(body)
    reply.geturl = lambda: url
    return reply


class Fetching(unittest.TestCase):
    def test_nan_from_a_source_is_an_error(self):
        for text in (b'{"v": NaN}', b'{"v": Infinity}', b'{"v": -Infinity}'):
            with patch('urllib.request.urlopen', return_value=response(text)), self.assertRaises(ValueError):
                collect.js('https://example.org/data')

    def test_oversized_answer_is_rejected(self):
        with patch.object(collect, 'MAX_BYTES', 10), patch('urllib.request.urlopen', return_value=response(b'x'*11)):
            with self.assertRaises(ValueError):
                collect.get('https://example.org/data')
        with patch.object(collect, 'MAX_BYTES', 10), patch('urllib.request.urlopen', return_value=response(b'x'*10)):
            self.assertEqual(len(collect.get('https://example.org/data')), 10)

    def test_redirect_to_http_is_rejected(self):
        with patch('urllib.request.urlopen', return_value=response(b'{}', 'http://example.org/data')):
            with self.assertRaises(ValueError):
                collect.get('https://example.org/data')

    def test_number_that_is_not_finite_never_reaches_a_module(self):
        for bad in (float('nan'), float('inf')):
            with self.assertRaises(ValueError):
                collect.collect_module('economy', lambda: dict(metrics={'EUR/SEK': bad}))
            with self.assertRaises(ValueError):
                collect.collect_module('disasters', lambda: dict(metrics={'n': 1}, points=[dict(lat=bad)]))

    def test_published_error_has_no_details(self):
        self.assertEqual(collect.error_label(OSError('secret path /home/runner')), 'OSError')


class Police(unittest.TestCase):
    def rows(self, *names):
        return [dict(name=n, summary='En 34-årig man från en by', url='/x', location={'name': 'Uppsala län'},
                     datetime='2026-12-20 22:56:00 +01:00') for n in names]

    def test_description_is_not_published(self):
        entry = next(police(self.rows('20 december 22.10, Misshandel, Uppsala')))
        self.assertNotIn('text', entry)
        self.assertEqual(entry['url'], 'https://polisen.se/x')

    def test_missing_persons_are_left_out(self):
        rows = self.rows('20 december 22.10, Försvunnen person, Heby', '20 december 22.10, Stöld, Heby')
        self.assertEqual([r['title'] for r in police(rows)], ['20 december 22.10, Stöld, Heby'])


class Archives(unittest.TestCase):
    def bundle(self, date):
        feeds = [dict(name='Polisen', entries=[dict(title='1, Stöld, Heby', text='beskrivning'),
                                               dict(title='2, Försvunnen person, Heby', text='beskrivning')]),
                 dict(name='SMHI', entries=[dict(title='Vind', text='behålls')])]
        return dict(time=date+'T12:00:00+00:00', data=dict(security=dict(feeds=feeds)))

    def test_old_archives_are_scrubbed(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for date in ('2026-11-01', '2026-12-20'):
                (folder/(date+'.json')).write_text(json.dumps(dict(history=[], current=self.bundle(date))), encoding='utf-8')
            current = dict(time='2026-12-21T12:00:00+00:00', data={})
            archive(folder, current, [current])
            def feeds(date):
                data = json.loads((folder/(date+'.json')).read_text(encoding='utf-8'))
                return {f['name']: f['entries'] for f in data['current']['data']['security']['feeds']}
            self.assertEqual(feeds('2026-12-20')['Polisen'], [dict(title='1, Stöld, Heby')])
            self.assertEqual(feeds('2026-11-01')['Polisen'], [])
            self.assertEqual(feeds('2026-11-01')['SMHI'][0]['text'], 'behålls')


class History(unittest.TestCase):
    def test_a_year_of_hourly_rows_stays_far_below_the_limit(self):
        end = dt.datetime(2026, 12, 28, tzinfo=dt.timezone.utc)
        row = lambda h: dict(time=(end-dt.timedelta(hours=h)).isoformat(),
                             data=dict(disasters=dict(metrics={'n': 1}, points=[1], items=['a'])))
        rows = compact([row(h) for h in range(500*24, -1, -1)])
        self.assertLess(len(rows), 2500)
        self.assertEqual(rows[-1]['data']['disasters']['points'], [1])
        self.assertEqual(rows[-24*5]['data']['disasters'], dict(metrics={'n': 1}))
        times = [dt.datetime.fromisoformat(r['time']) for r in rows]
        self.assertEqual(times, sorted(times))
        self.assertGreaterEqual((times[-1]-times[0]).days, 365)
        self.assertLessEqual(max(b-a for a, b in zip(times, times[1:])), dt.timedelta(hours=6))
        self.assertEqual(sum(end-t <= dt.timedelta(days=30) for t in times), 30*24+1)

    def test_compacting_twice_changes_nothing(self):
        end = dt.datetime(2026, 12, 28, tzinfo=dt.timezone.utc)
        rows = compact([dict(time=(end-dt.timedelta(hours=h)).isoformat(), data={}) for h in range(60*24, -1, -1)])
        self.assertEqual(compact(rows), rows)


class Page(unittest.TestCase):
    def test_policy_covers_every_host_the_app_contacts(self):
        page = (ROOT/'index.html').read_text(encoding='utf-8')
        app = (ROOT/'app.js').read_text(encoding='utf-8')
        policy = re.search(r'http-equiv="Content-Security-Policy" content="([^"]+)"', page)[1]
        self.assertIn("default-src 'none'", policy)
        self.assertRegex(policy, r"script-src 'self'(;|$)")
        self.assertNotIn('<script>', page)
        connect = re.search(r'connect-src ([^;]+)', policy)[1].split()
        hosts = set(re.findall(r"https://(?:api\.wheretheiss\.at|[a-z-]*api\.open-meteo\.com)", app))
        self.assertEqual(set(connect), {"'self'"} | hosts)

    def test_privacy_policy_is_linked_and_names_the_recipients(self):
        self.assertIn('href="privacy.html"', (ROOT/'index.html').read_text(encoding='utf-8'))
        text = (ROOT/'privacy.html').read_text(encoding='utf-8')
        for word in ('Open-Meteo', 'wheretheiss.at', 'IP-adress', 'IP address', 'Polisen'):
            self.assertIn(word, text)

    def test_published_files_include_everything_the_page_loads(self):
        workflow = (ROOT/'.github/workflows/pages.yml').read_text(encoding='utf-8')
        copied = re.search(r'cp (index\.html .*?) public/', workflow)[1].split()
        page = (ROOT/'index.html').read_text(encoding='utf-8')
        for name in re.findall(r'(?:src|href)="([\w.-]+\.(?:js|css|json|html))["?]', page):
            self.assertIn(name, copied)


class Workflows(unittest.TestCase):
    def test_actions_are_pinned(self):
        for path in (ROOT/'.github/workflows').glob('*.yml'):
            for use in re.findall(r'uses: (\S+)', path.read_text(encoding='utf-8')):
                self.assertRegex(use, r'@[0-9a-f]{40}$', path.name)

    def test_failed_deploy_is_tried_once_more(self):
        text = (ROOT/'.github/workflows/pages.yml').read_text(encoding='utf-8')
        first, second = text.split('actions/deploy-pages@')[1:]
        self.assertIn('id: deploy\n        continue-on-error: true', first)
        self.assertIn("if: steps.deploy.outcome == 'failure'", first)
        self.assertIn('id: retry', second)
        self.assertNotIn('continue-on-error', second)   # misslyckas även det andra försöket ska det synas

    def test_collecting_job_cannot_write(self):
        text = (ROOT/'.github/workflows/collect.yml').read_text(encoding='utf-8')
        collecting, publishing = text.split('\n  publish:\n')
        self.assertIn('scripts/collect.py', collecting)
        self.assertNotIn('contents: write', collecting)
        self.assertNotIn('pip install', publishing)
        self.assertNotIn('python', publishing)


if __name__ == '__main__':
    unittest.main()
