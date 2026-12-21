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

    def test_police_gps(self):
        def row(value):
            location = {'name':'Stockholms län'} if value is None else {'name':'Stockholms län','gps':value}
            return dict(name='Test', location=location, summary='', url='/x', datetime='2026-12-20 22:56:00 +01:00')
        first = next(police([row('59.329324,18.068581')]))
        self.assertEqual((first['lat'], first['lon']), (59.3293, 18.0686))
        for broken in (None, '', 'okänd', '59.3', '40.0,18.0', 'x,y', 123):
            entry = next(police([row(broken)]))
            self.assertNotIn('lat', entry)
            self.assertEqual(entry['region'], 'Stockholms län')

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

    def test_shared_rate_limit(self):
        collect.forecast.cache_clear()
        self.addCleanup(collect.forecast.cache_clear)
        with patch('collect.js', side_effect=OSError('429')) as fetch:
            for fn in (collect.weather,collect.astronomy,collect.hydrology):
                with self.assertRaises(KeyError):
                    fn()
            fetch.assert_called_once_with(collect.FORECAST)

    def test_hydrology_fallback(self):
        row={'time':'2026-12-17T20:00Z','data':{'instant':{'details':{}},
             'next_6_hours':{'details':{'precipitation_amount':0}}}}
        with patch('collect.forecast',return_value={'properties':{'timeseries':[row]}}):
            result=collect.collect_module('hydrology',lambda: {})
            self.assertTrue(result['partial_error'])
            self.assertNotIn('Markfukt m³/m³',result['metrics'])

    def test_report(self):
        from sverige import assessment, TERROR
        page = ('Säkerhetspolisen bedömer att terrorhotnivån i Sverige är förhöjd, vilket motsvarar nivå tre på den femgradiga terrorhotskalan.'
                '<a href="https://example.org/">Säkerhetspolisens senaste bedömning av terrorhotnivån</a>')
        def read(text):
            return assessment(lambda u:text.encode() if u==TERROR else b'',lambda:'test')
        self.assertNotIn('report',read(page))
        self.assertIn('report',read(page.replace('example.org','www.sakerhetspolisen.se/ovriga-sidor/nyheter')))
