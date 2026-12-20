import unittest
from unittest import mock
import collect

ROW={'time':'2026-12-20T19:00:00Z','data':{'instant':{'details':{'air_temperature':1.3,'wind_speed':1.4,
     'relative_humidity':99.9,'air_pressure_at_sea_level':1004.5}},'next_6_hours':{'details':{'precipitation_amount':0.2}}}}

def met(row):
    return lambda url: {'properties':{'timeseries':[row]}}

class MetReserv(unittest.TestCase):
    def fail(self): raise OSError('avbrott')
    def test_riktning_tas_med_nar_den_finns(self):
        row={**ROW,'data':{**ROW['data'],'instant':{'details':{**ROW['data']['instant']['details'],'wind_from_direction':225.0}}}}
        with mock.patch.object(collect,'forecast',met(row)):
            r=collect.collect_module('weather',self.fail)
        self.assertTrue(r['fallback']);self.assertEqual(r['metrics']['Vindriktning °'],225.0)
    def test_riktning_utelamnas_nar_den_saknas(self):
        with mock.patch.object(collect,'forecast',met(ROW)):
            r=collect.collect_module('weather',self.fail)
        self.assertNotIn('Vindriktning °',r['metrics']);self.assertEqual(r['metrics']['Vind km/h'],5.0)

if __name__=='__main__': unittest.main()
