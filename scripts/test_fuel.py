import datetime, unittest
from fuel import parse_preem, parse_brent, fuel

TODAY = datetime.date(2026, 12, 20)


def row(category, product, price, day):
    s = '<span class="label">{}</span>'
    return ('<tr class="_row"><td>' + s.format(category) + '<span>' + product + '</span></td>'
            '<td>' + s.format('Pris inkl. moms') + '<span>' + price + '</span></td>'
            '<td>' + s.format('Gäller fr.om') + '<span>' + day + '</span></td></tr>')


PAGE = ('<table><thead><tr><th>Diesel</th><th>Pris inkl. moms</th></tr></thead><tbody>'
        + row('Diesel', 'Preem Evolution Diesel', '22,89 kr/l', '2026-12-18')
        + row('Diesel', 'HVO100', '31,20 kr/l', '2026-12-18')
        + row('Bensin', 'Preem Evolution Bensin 95', '18,39 kr/l', '2026-12-18')
        + row('Bensin', 'Bensin 98', '19,69 kr/l', '2026-12-18')
        + row('Alternativa drivmedel', 'Etanol E85', '15,59 kr/l', '2026-12-18')
        + row('Alternativa drivmedel', 'CBG - Fordonsgas', '35,74 kr/kg', '2026-11-25')
        + '</tbody></table><table>'
        + row('Bulk', 'Preem Evolution Diesel', '19 000,00 kr/m3', '2026-12-18')
        + row('Truck', 'Preem Evolution Bensin 95', '17,00 kr/l', '2026-12-18')
        + '</table>')


class Fuel(unittest.TestCase):
    def test_preem_table(self):
        metrics, valid = parse_preem(PAGE, TODAY)
        self.assertEqual(metrics['Bensin 95 kr/l'], 18.39)  # första tabellen gäller
        self.assertEqual(metrics['Diesel kr/l'], 22.89)
        self.assertEqual(metrics['Fordonsgas kr/kg'], 35.74)
        self.assertEqual(len(metrics), 6)
        self.assertEqual(valid, datetime.date(2026, 12, 18))

    def test_preem_empty_or_changed(self):
        for page in ('', '<html></html>', PAGE.replace('kr/l', 'SEK')):
            with self.assertRaises(ValueError):
                parse_preem(page, TODAY)
        with self.assertRaises(ValueError):
            parse_preem(PAGE.replace('18,39', '99,39'), TODAY)
        with self.assertRaises(ValueError):
            parse_preem(PAGE.replace('2026-12-18', '2027-02-01'), TODAY)

    def test_brent(self):
        rows = [(datetime.date(2026, 12, 11), 84.37), (datetime.date(2026, 12, 15), 83.33), (datetime.date(2026, 12, 16), '')]
        self.assertEqual(parse_brent(rows, TODAY), (83.33, datetime.date(2026, 12, 15)))
        for bad in ([], [(datetime.date(2026, 10, 1), 80.0)], [(datetime.date(2026, 12, 15), 0.5)]):
            with self.assertRaises(ValueError):
                parse_brent(bad, TODAY)

    def test_sources_isolated(self):
        def preem_only(url):
            if 'preem' in url:
                return PAGE.encode()
            raise OSError('avbrott')
        data = fuel(preem_only, TODAY, wait=0)
        self.assertTrue(data['partial_error'])
        self.assertNotIn('Brent USD/fat', data['metrics'])
        self.assertTrue(any('Oljepris saknas' in i for i in data['items']))

        previous = {'metrics': {'Brent USD/fat': 83.33}, 'brent_date': '2026-12-15'}
        kept = fuel(preem_only, TODAY, previous, wait=0)
        self.assertEqual(kept['metrics']['Brent USD/fat'], 83.33)
        self.assertFalse(kept['partial_error'])
        self.assertTrue(any('föregående hämtning' in i for i in kept['items']))
        stale = fuel(preem_only, TODAY, {'metrics': {'Brent USD/fat': 80.0}, 'brent_date': '2026-10-01'}, wait=0)
        self.assertNotIn('Brent USD/fat', stale['metrics'])

        def nothing(url):
            raise OSError('avbrott')
        with self.assertRaises(ValueError):
            fuel(nothing, TODAY, wait=0)


if __name__ == '__main__':
    unittest.main()
