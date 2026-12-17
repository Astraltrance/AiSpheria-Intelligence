import unittest
from unittest.mock import patch
import collect
from sverige import feeds, police, notices


class Sweden(unittest.TestCase):
    def test_isolation(self):
        def fetch(url):
            if 'smhi' in url:
                raise TimeoutError()
            return []
        rows = feeds(fetch, lambda: 'now')
        self.assertEqual([bool(x.get('error')) for x in rows], [False, True, False, False])

    def test_police_order(self):
        rows = [dict(name='Test', location={'name':'Län'}, summary='', url='/x',
                     datetime=f'2026-12-17 {hour}:00:00 +01:00') for hour in (9,10)]
        self.assertIn('T10:', next(police(rows))['time'])

    def test_notice(self):
        row = next(notices([{'Headline':'VMA', 'Preamble':'<p>Råd</p>', 'Web':'https://example.org'}]))
        self.assertEqual(row['text'], 'Råd')
        self.assertEqual(row['url'], 'https://www.krisinformation.se/')

    @patch('collect.js', return_value=[])
    @patch('collect.get', return_value=b'<a href="#main">Till sidans huvudinnehall</a>')
    def test_navigation(self, *_):
        result = collect.security_extended()
        self.assertFalse(any(f['entries'] for f in result['bulletins']))
        self.assertNotIn('Säpos officiella terrorhotnivå (1–5)', result['metrics'])

    def test_assessment(self):
        from sverige import assessment, NCT
        crisis = 'Säkerhetspolisen bedömer att terrorhotnivån i Sverige är förhöjd, vilket motsvarar nivå tre på den femgradiga terrorhotskalan.'
        nct = 'Terrorhotnivån ligger på ett högt hot, en fyra på den femgradiga skalan'
        def check(a,b):
            return assessment(lambda url: (a if url==NCT else b).encode(),lambda:'test')
        self.assertEqual(check('',crisis)['level'],3)
        self.assertEqual(check(nct,'')['level'],4)
        self.assertEqual(check(nct,crisis)['status'],'conflict')
        self.assertEqual(check('',crisis.replace('tre','två'))['status'],'conflict')
        self.assertEqual(check('','')['status'],'missing')
