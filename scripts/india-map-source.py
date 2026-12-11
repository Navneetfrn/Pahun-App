# Builds src/data/indiaMap.ts from DataMeet's States/Admin2 shapefile (CC BY 4.0).
# pip install pyshp shapely; python3 scripts/india-map-source.py <path>/Admin2 0.03 > india.json
# then convert to TS (see the header of src/data/indiaMap.ts).
import shapefile, math, json, sys
from shapely.geometry import shape, Polygon, MultiPolygon
r = shapefile.Reader(sys.argv[1])
feats = [(rec[0], shape(s.__geo_interface__)) for s, rec in zip(r.shapes(), r.records())]
k = math.cos(math.radians(22))
allb = [g.bounds for _, g in feats]
minx = min(b[0] for b in allb); maxx = max(b[2] for b in allb); miny = min(b[1] for b in allb); maxy = max(b[3] for b in allb)
W = 1000
sx = W / ((maxx - minx) * k)
H = round((maxy - miny) * sx)
def P(x, y): return ((x - minx) * k * sx, (maxy - y) * sx)
out = []
tol = float(sys.argv[2])
for name, g in feats:
    g = g.simplify(tol, preserve_topology=True)
    polys = list(g.geoms) if isinstance(g, MultiPolygon) else [g]
    d = []
    for p in polys:
        if p.area < (tol * tol * 4) and name not in ('Lakshadweep','Andaman & Nicobar','Chandigarh','Puducherry','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa'): continue
        pts = [P(x, y) for x, y in p.exterior.coords]
        d.append('M' + 'L'.join(f'{x:.0f},{y:.0f}' for x, y in pts[:-1]) + 'Z')
    rp = g.representative_point(); c = P(rp.x, rp.y)
    b = g.bounds; bx = P(b[0], b[3]); by = P(b[2], b[1])
    out.append({'name': name, 'd': ''.join(d), 'cx': round(c[0]), 'cy': round(c[1]), 'box': [round(bx[0]), round(bx[1]), round(by[0]), round(by[1])]})
print(json.dumps({'w': W, 'h': H, 'states': out}))
