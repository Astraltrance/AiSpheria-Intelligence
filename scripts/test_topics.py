import unittest
from topics import reports, satellites, transport, STATIONS


class Topics(unittest.TestCase):
    def test_links_and_duplicates(self):
        item='<item><title>A</title><link>https://news.un.org/a</link><pubDate>Thu, 17 Dec 2026 12:00:00 GMT</pubDate></item>'
        feed='<rss><channel>'+item*2+item.replace('news.un.org','example.org')+'</channel></rss>'
        self.assertEqual(len(reports('geopolitics',lambda _:feed)['entries']),1)
        with self.assertRaises(ValueError):
            reports('health',lambda _:feed)

    def test_empty_traffic(self):
        self.assertEqual(transport(lambda _:dict(messages=[],pagination=dict(totalhits=0)))['entries'],[])
        with self.assertRaises(ValueError):
            transport(lambda _:dict(messages=[]))

    def test_stale_iss(self):
        data=satellites(lambda u:[dict(OBJECT_NAME='CSS (TIANHE)',MEAN_MOTION=15,EPOCH='2026-12-17T00:00:00')] if u==STATIONS else dict(timestamp=0))
        self.assertTrue(data['partial_error'])
        self.assertEqual(list(data['metrics'].values()),[96])
