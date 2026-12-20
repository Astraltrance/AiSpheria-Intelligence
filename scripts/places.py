"""Platser för jordglobens lager: koordinater ur NASA EONET och ISS-position. Ingen AI, inga nycklar."""

# EONET:s kategorier på svenska och som kort kod i globens lista
CATEGORIES = {
    'Wildfires': ('Skogsbrand', 'BRAND'), 'Severe Storms': ('Kraftig storm', 'STORM'),
    'Volcanoes': ('Vulkan', 'VULKAN'), 'Sea and Lake Ice': ('Havs- och sjöis', 'IS'),
    'Floods': ('Översvämning', 'FLOD'), 'Drought': ('Torka', 'TORKA'),
    'Earthquakes': ('Jordbävning', 'SKALV'), 'Dust and Haze': ('Stoft och dis', 'STOFT'),
    'Landslides': ('Jordskred', 'SKRED'), 'Snow': ('Snö', 'SNÖ'),
    'Temperature Extremes': ('Extrem temperatur', 'TEMP'), 'Water Color': ('Vattenfärg', 'VATTEN'),
    'Manmade': ('Människoorsakad', 'ANNAT'),
}


def _valid(lon, lat):
    return (isinstance(lon, (int, float)) and isinstance(lat, (int, float))
            and not isinstance(lon, bool) and not isinstance(lat, bool)
            and -180 <= lon <= 180 and -90 <= lat <= 90)


def eonet_points(events):
    """Senaste geometrin per händelse. Punkt används som den är, polygon som medelvärde av första ringen.
    Händelser utan giltiga koordinater hoppas över."""
    points = []
    for event in events if isinstance(events, list) else []:
        try:
            geo = event['geometry'][-1]
            if geo['type'] == 'Point':
                lon, lat = geo['coordinates'][:2]
            elif geo['type'] == 'Polygon':
                ring = [c for c in geo['coordinates'][0] if _valid(*c[:2])]
                lon, lat = sum(c[0] for c in ring) / len(ring), sum(c[1] for c in ring) / len(ring)
            else:
                continue
            if not _valid(lon, lat):
                continue
            category = (event.get('categories') or [{}])[0].get('title', '')
            label, code = CATEGORIES.get(category, ('Naturhändelse', 'ANNAT'))
            points.append({'lon': round(lon, 4), 'lat': round(lat, 4), 'title': str(event.get('title', ''))[:160],
                           'category': label, 'code': code, 'date': str(geo.get('date', ''))[:20]})
        except (KeyError, IndexError, TypeError, ValueError, ZeroDivisionError):
            continue
    return points
