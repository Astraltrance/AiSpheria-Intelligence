"""Bygger geo/land-110m.json från world-atlas (Natural Earth 1:110m).

Hämta paketet med `npm pack world-atlas@2` och packa upp det. Kör sedan
`python scripts/build_land.py <sökväg till package/land-110m.json>`.
Resultatet är en SVG-väg i ekvirektangulär projektion: x = longitud + 180,
y = 90 − latitud. Appen behöver därför inget kartbibliotek.
"""
import json
import sys
from pathlib import Path


def decode(topology):
    scale = topology['transform']['scale']
    shift = topology['transform']['translate']
    arcs = []
    for arc in topology['arcs']:
        x = y = 0
        points = []
        for dx, dy in arc:
            x += dx
            y += dy
            points.append((x * scale[0] + shift[0], y * scale[1] + shift[1]))
        arcs.append(points)
    return arcs


def ring(indices, arcs):
    points = []
    for index in indices:
        arc = arcs[index] if index >= 0 else arcs[~index][::-1]
        points.extend(arc[1:] if points else arc)
    return points


def build(source):
    topology = json.loads(Path(source).read_text())
    arcs = decode(topology)
    parts = []
    for geometry in topology['objects']['land']['geometries']:
        polygons = geometry['arcs'] if geometry['type'] == 'MultiPolygon' else [geometry['arcs']]
        for polygon in polygons:
            for indices in polygon:
                points = ring(indices, arcs)
                if len(points) < 3:
                    continue
                coords = [(round(lon + 180, 1), round(90 - lat, 1)) for lon, lat in points]
                simple = [coords[0]]
                for point in coords[1:]:
                    if point != simple[-1]:
                        simple.append(point)
                # Bryt vägen där ringen korsar datumlinjen, annars ritas streck tvärs över kartan.
                pieces = [[simple[0]]]
                for point in simple[1:]:
                    if abs(point[0] - pieces[-1][-1][0]) > 180:
                        pieces.append([])
                    pieces[-1].append(point)
                closed = len(pieces) == 1
                for piece in pieces:
                    if len(piece) > 1:
                        parts.append('M' + 'L'.join(f'{x:g} {y:g}' for x, y in piece) + ('Z' if closed else ''))
    return {
        'source': 'Natural Earth 1:110m via world-atlas 2.0.2',
        'license': 'Natural Earth: fri användning (public domain). world-atlas: ISC-licens, Copyright 2013-2019 Michael Bostock.',
        'projection': 'Ekvirektangulär: x = longitud + 180, y = 90 − latitud, ruta 360 × 180',
        'path': ''.join(parts),
    }


if __name__ == '__main__':
    output = Path(__file__).resolve().parent.parent / 'geo' / 'land-110m.json'
    output.parent.mkdir(exist_ok=True)
    output.write_text(json.dumps(build(sys.argv[1]), ensure_ascii=False, separators=(',', ':')))
    print(output, output.stat().st_size, 'byte')
