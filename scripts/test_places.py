import unittest
from datetime import datetime, timezone
from places import eonet_points
from topics import satellites, STATIONS


class Eonet(unittest.TestCase):
    def test_punkt_och_polygon(self):
        events = [
            {'title': 'Wildfire X', 'categories': [{'title': 'Wildfires'}],
             'geometry': [{'type': 'Point', 'coordinates': [1, 1], 'date': '2026-12-01T00:00:00Z'},
                          {'type': 'Point', 'coordinates': [150.3, -33.6], 'date': '2026-12-19T00:00:00Z'}]},
            {'title': 'Iceberg', 'categories': [{'title': 'Sea and Lake Ice'}],
             'geometry': [{'type': 'Polygon', 'coordinates': [[[-40, -70], [-50, -70], [-50, -66], [-40, -66]]]}]},
        ]
        p = eonet_points(events)
        self.assertEqual(len(p), 2)
        self.assertEqual((p[0]['lon'], p[0]['lat'], p[0]['category'], p[0]['code']), (150.3, -33.6, 'Skogsbrand', 'BRAND'))
        self.assertEqual((p[1]['lon'], p[1]['lat']), (-45, -68))

    def test_tomt_och_andrat_format(self):
        self.assertEqual(eonet_points([]), [])
        self.assertEqual(eonet_points(None), [])
        bad = [{'title': 'a'}, {'geometry': []}, {'geometry': [{'type': 'Point', 'coordinates': [200, 10]}]},
               {'geometry': [{'type': 'Point', 'coordinates': ['x', 1]}]}, {'geometry': [{'type': 'Line', 'coordinates': [[0, 0]]}]},
               {'geometry': [{'type': 'Polygon', 'coordinates': [[]]}]}]
        self.assertEqual(eonet_points(bad), [])

    def test_okand_kategori(self):
        p = eonet_points([{'title': 'Ny', 'categories': [{'title': 'Something new'}],
                           'geometry': [{'type': 'Point', 'coordinates': [10, 60]}]}])
        self.assertEqual((p[0]['category'], p[0]['code']), ('Naturhändelse', 'ANNAT'))


class Iss(unittest.TestCase):
    def test_position_sparas_som_tal(self):
        now = datetime.now(timezone.utc).timestamp()
        row = dict(timestamp=now, latitude=-26.69, longitude=57.14, altitude=420, velocity=27500, units='kilometers')
        d = satellites(lambda u: [dict(OBJECT_NAME='CSS (TIANHE)', MEAN_MOTION=15.6, EPOCH='2026-12-17T00:00:00')] if u == STATIONS else row)
        self.assertEqual((d['points'][0]['lat'], d['points'][0]['lon']), (-26.69, 57.14))

    def test_ingen_position_vid_fel(self):
        d = satellites(lambda u: [dict(OBJECT_NAME='CSS (TIANHE)', MEAN_MOTION=15.6, EPOCH='2026-12-17T00:00:00')] if u == STATIONS else dict(timestamp=0))
        self.assertEqual(d['points'], [])


if __name__ == '__main__':
    unittest.main()
