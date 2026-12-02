/* Builds the Destinations map (an inline SVG partial) and the small region maps used by the trip finder.
   Run once whenever the map needs to change; the website itself needs nothing extra at runtime.

   Needs these npm packages in some scratch folder (not in this repository):
     npm install world-atlas@2.0.2 d3-geo@3.1.1 topojson-client@3.1.0 @geo-maps/earth-lakes-1km@0.6.0 polygon-clipping@0.15.7
   Then, from that folder:
     NODE_PATH=./node_modules node /path/to/repo/_tools/make-destmap.cjs /path/to/repo

   Data: country outlines from Natural Earth via world-atlas (public domain); lakes from OpenStreetMap via geo-maps
   (ODbL, credited under the map on the page). */
const fs = require('fs'), path = require('path');
const topo = require('topojson-client'), d3 = require('d3-geo'), pc = require('polygon-clipping');
const ROOT = process.argv[2] || path.join(__dirname, '..');

const W = 800;
const EXTENT = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[10, -35.5], [51, 6], [10, 6], [51, -35.5]] } };
const DEST = { 'Zimbabwe': 'zimbabwe', 'South Africa': 'south-africa', 'Botswana': 'botswana', 'Tanzania': 'tanzania', 'Kenya': 'kenya', 'Uganda': 'uganda' };
const REQ = { 'Namibia': 'namibia', 'Zambia': 'zambia', 'Rwanda': 'rwanda' };   // "Other countries": tailor-made on request

/* country name labels: [lon, lat] */
const NAMES = {
  zimbabwe: ['Zimbabwe', 29.7, -19.0], 'south-africa': ['South Africa', 23.6, -30.6], botswana: ['Botswana', 24.4, -23.0],
  tanzania: ['Tanzania', 34.4, -6.4], kenya: ['Kenya', 38.3, 0.9], uganda: ['Uganda', 32.2, 1.9],
  namibia: ['Namibia', 16.9, -21.6], zambia: ['Zambia', 26.6, -13.6], rwanda: ['Rwanda', 29.9, -2.0]
};
/* places shown when a country is chosen: [name, lon, lat, label side r|l|t|b] */
const PLACES = {
  zimbabwe: [['Victoria Falls', 25.86, -17.92, 'l'], ['Hwange', 26.6, -18.75, 'b'], ['Lake Kariba', 28.1, -16.95, 't'], ['Mana Pools', 29.45, -15.8, 'r'],
             ['Harare', 31.05, -17.83, 'r'], ['Eastern Highlands', 32.75, -18.6, 'b'], ['Matobo Hills', 28.5, -20.55, 'l'], ['Great Zimbabwe', 30.93, -20.27, 'r']],
  'south-africa': [['Cape Town', 18.42, -33.92, 'r'], ['Johannesburg', 28.05, -26.2, 'l'], ['Kruger', 31.55, -24.0, 'r'], ['Panorama Route', 30.85, -24.8, 'l'],
                   ['Durban', 31.03, -29.86, 'r'], ['Mapungubwe', 29.37, -22.25, 'r']],
  botswana: [['Okavango Delta', 22.8, -19.3, 'l'], ['Chobe', 24.7, -18.4, 't'], ['Maun', 23.42, -19.98, 'b']],
  tanzania: [['Serengeti', 34.8, -2.33, 'l'], ['Ngorongoro Crater', 35.58, -3.2, 'b'], ['Mount Kilimanjaro', 37.35, -3.07, 'r'], ['Zanzibar', 39.25, -6.16, 'r']],
  kenya: [['Maasai Mara', 35.14, -1.5, 'l'], ['Amboseli', 37.25, -2.65, 'b'], ['Lake Nakuru', 36.08, -0.36, 'r'], ['Mombasa & Diani Beach', 39.62, -4.18, 'r']],
  uganda: [['Bwindi & Lake Bunyonyi', 29.66, -1.05, 'r'], ['Queen Elizabeth', 29.95, -0.2, 'r'], ['Kibale', 30.4, 0.55, 'r'], ['Murchison Falls', 31.75, 2.25, 'r'],
           ['Kidepo Valley', 33.8, 3.85, 'r']]
};

const r1 = v => Math.round(v * 10) / 10;
function build(atlas, lakes, opts) {
  const fc = topo.feature(atlas, atlas.objects.countries);
  const proj = d3.geoMercator().fitWidth(W, EXTENT);
  const b = d3.geoPath(proj).bounds(EXTENT); const H = Math.round(b[1][1]);
  proj.clipExtent([[0, 0], [W, H]]);
  const gp = d3.geoPath(proj).digits(opts.digits);
  const inView = f => { const bb = gp.bounds(f); return isFinite(bb[0][0]) && bb[1][0] > 0 && bb[0][0] < W && bb[1][1] > 0 && bb[0][1] < H; };
  const feats = fc.features.filter(inView);
  return { proj, gp, H, feats, lakes: lakes ? lakeFeatures(lakes, proj) : [] };
}
/* Lakes: the source data is cut into tiles, so pieces of one lake are merged first (no seams), then each outline is
   projected, simplified to the map's scale, softened and written as a path. Small lakes get class "s": the page shows them only
   when a country is zoomed in, so the full map stays clean. */
function lakeFeatures(geo, proj) {
  const polys = [];
  for (const g of geo.geometries) {
    const P = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const p of P) {
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (const [x, y] of p[0]) { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
      if (minx < 10 || maxx > 51 || miny < -35.5 || maxy > 6) continue;
      if ((maxx - minx) * (maxy - miny) < 0.002) continue;          // smaller than about 5 km across: invisible even zoomed in
      polys.push(p);
    }
  }
  const merged = pc.union(...polys.map(p => [p]));
  const ring = r => round(smooth(r.map(c => proj(c)), 0.9));
  const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };
  const out = [];
  for (const poly of merged) {
    const outer = ring(poly[0]); if (outer.length < 4) continue;
    const a = area(outer); if (a < 1) continue;
    const holes = poly.slice(1).map(ring).filter(h => h.length >= 4 && area(h) >= 4);
    const d = enc([outer, ...holes]); if (d) out.push({ d, small: a < 6 });
  }
  return out;
}
/* one Chaikin pass: cuts every corner, so outlines read as softly drawn shorelines */
function round(p) {
  if (p.length < 4) return p;
  const o = [];
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
  return o;
}
/* Compact SVG path: absolute start point per ring, then relative steps in tenths of a unit, minimal separators */
function fmt(v) { let t = (v / 10).toFixed(1); if (t.endsWith('.0')) t = t.slice(0, -2); return t.replace(/^(-?)0\./, '$1.'); }
function nums(list) { let o = '', prev = ''; for (const n of list) { if (o && !(n[0] === '-' || (n[0] === '.' && prev.includes('.')))) o += ' '; o += n; prev = n; } return o; }
function enc(rings) {
  let d = '';
  for (const r of rings) {
    const q = [];
    for (const [x, y] of r) { const p = [Math.round(x * 10), Math.round(y * 10)], l = q[q.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) q.push(p); }
    if (q.length > 1 && q[0][0] === q[q.length - 1][0] && q[0][1] === q[q.length - 1][1]) q.pop();
    if (q.length < 3) continue;
    const steps = []; for (let i = 1; i < q.length; i++) steps.push(fmt(q[i][0] - q[i - 1][0]), fmt(q[i][1] - q[i - 1][1]));
    d += 'M' + nums([fmt(q[0][0]), fmt(q[0][1])]) + 'l' + nums(steps) + 'z';
  }
  return d;
}
/* re-encode a d3-geo path string (only M, L and Z commands) */
function recode(d) {
  const rings = []; let cur = null;
  for (const c of d.match(/[MLZ][^MLZ]*/g)) {
    if (c[0] === 'Z') { cur = null; continue; }
    const [x, y] = c.slice(1).split(',').map(Number);
    if (c[0] === 'M' || !cur) { cur = []; rings.push(cur); }
    cur.push([x, y]);
  }
  return enc(rings);
}
/* Visvalingam-Whyatt on a closed ring: drops the point that adds the least area until every remaining corner adds at
   least minArea (map units squared). Unlike Douglas-Peucker it removes thin spikes and inlets, so shorelines read as
   clean, natural outlines when the map is zoomed in. */
function smooth(pts, minArea) {
  const p = pts.slice();
  if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop();
  const tri = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  while (p.length > 4) {
    let mi = -1, ma = Infinity; const n = p.length;
    for (let i = 0; i < n; i++) { const a = tri(p[(i - 1 + n) % n], p[i], p[(i + 1) % n]); if (a < ma) { ma = a; mi = i; } }
    if (ma >= minArea) break;
    p.splice(mi, 1);
  }
  return p;
}
/* Douglas-Peucker on projected points; tolerance in map units (the map is 800 units wide) */
function simplify(pts, tol) {
  if (pts.length < 5) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop(); const [x1, y1] = pts[s], [x2, y2] = pts[e];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    let best = -1, bi = -1;
    for (let i = s + 1; i < e; i++) {
      const d = L < 1e-9 ? Math.hypot(pts[i][0] - x1, pts[i][1] - y1)     // closed ring: start and end are the same point
                         : Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L;
      if (d > best) { best = d; bi = i; }
    }
    if (best > tol) { keep[bi] = 1; stack.push([s, bi], [bi, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/* ---------- main map ---------- */
const atlas50 = require('world-atlas/countries-50m.json');
const lakesGeo = require('@geo-maps/earth-lakes-1km/map.geo.json');
const M = build(atlas50, lakesGeo, { digits: 1 });
const P = (lon, lat) => M.proj([lon, lat]).map(r1);
let land = '', req = '', dest = '';
for (const f of M.feats) {
  const n = f.properties.name, raw = M.gp(f); if (!raw) continue; const d = recode(raw); if (!d) continue;
  if (DEST[n]) {
    const bb = M.gp.bounds(f).flat().map(r1);
    dest += `<path class="dm-c" data-c="${DEST[n]}" data-bb="${bb[0]},${bb[1]},${r1(bb[2] - bb[0])},${r1(bb[3] - bb[1])}" d="${d}"/>`;
  } else if (REQ[n]) req += `<path class="dm-r" data-c="${REQ[n]}" d="${d}"/>`;
  else land += `<path d="${d}"/>`;
}
const lakes = M.lakes.map(l => `<path${l.small ? ' class="s"' : ''} d="${l.d}"/>`).join('');
let names = '';
for (const [id, [label, lon, lat]] of Object.entries(NAMES)) { const [x, y] = P(lon, lat); names += `<text class="dm-n${REQ[Object.keys(REQ).find(k => REQ[k] === id)] ? ' dm-nr' : ''}" data-c="${id}" x="${x}" y="${y}">${label}</text>`; }
let places = '';
for (const [id, list] of Object.entries(PLACES)) for (const [label, lon, lat, side] of list) {
  const [x, y] = P(lon, lat);
  places += `<g class="dm-pl" data-c="${id}" data-lp="${side}" transform="translate(${x} ${y})"><circle r="4.5"/><text>${label}</text></g>`;
}
const svg = `<svg class="dm-svg" viewBox="0 0 ${W} ${M.H}" data-vb="0,0,${W},${M.H}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">` +
  `<rect class="dm-sea" x="-2000" y="-2000" width="${W + 4000}" height="${M.H + 4000}"/>` +
  `<g class="dm-land">${land}</g><g class="dm-req">${req}</g><g class="dm-dest">${dest}</g><g class="dm-lakes">${lakes}</g>` +
  `<g class="dm-names">${names}</g><g class="dm-places">${places}</g></svg>`;
fs.writeFileSync(path.join(ROOT, '_src/partials/destmap.html'), '<!-- generated by _tools/make-destmap.cjs: do not edit by hand -->\n' + svg + '\n');
console.log('destmap.html', (svg.length / 1024).toFixed(1) + ' KB', 'H', M.H, 'countries', M.feats.length, 'lakes', M.lakes.length, 'small', M.lakes.filter(l => l.small).length, 'lake KB', (lakes.length / 1024).toFixed(1));

/* ---------- small region maps for the trip finder ---------- */
const atlas110 = require('world-atlas/countries-110m.json');
const S = build(atlas110, null, { digits: 0 });
const REGIONS = { zimbabwe: ['Zimbabwe'], southern: ['South Africa', 'Botswana'], east: ['Tanzania', 'Kenya', 'Uganda'], all: Object.keys(DEST) };
for (const [key, list] of Object.entries(REGIONS)) {
  let a = '', on = '';
  for (const f of S.feats) { const d = S.gp(f); if (!d) continue; if (list.includes(f.properties.name)) on += d; else a += d; }
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${S.H}"><path d="${a}" fill="#E8E1D3" stroke="#FCFBF7" stroke-width="3"/><path d="${on}" fill="#004B49" stroke="#FCFBF7" stroke-width="3"/></svg>`;
  fs.writeFileSync(path.join(ROOT, `images/map-region-${key}.svg`), out);
  console.log(`map-region-${key}.svg`, (out.length / 1024).toFixed(1) + ' KB');
}

/* ---------- country locator maps for the "Other Countries" cards (one small inline SVG each) ----------
   The country is drawn in Malachite green, Malachite's six main destinations in a lighter green, lakes in blue, the rest sand.
   Gold numbered markers match the numbered place list on each card (the places come from the card's description). */
const LW = 400, LH = 280, PAD = 34;
const LOC = {
  namibia: { focus: 'Namibia', label: [17.4, -22.0],
    places: [['Sossusvlei', 15.29, -24.73], ['Etosha National Park', 16.4, -18.85], ['Skeleton Coast', 13.0, -19.98]],
    neighbours: [['Angola', 16.2, -16.35], ['Botswana', 23.7, -22.9], ['South Africa', 19.6, -29.9], ['Zambia', 25.2, -16.7]] },
  zambia: { focus: 'Zambia', label: [26.6, -14.0],
    places: [['Livingstone', 25.86, -17.85], ['Lower Zambezi', 29.3, -15.55], ['South Luangwa', 31.8, -13.0]],
    neighbours: [['Zimbabwe', 29.6, -18.6], ['Botswana', 25.6, -19.2], ['Angola', 20.6, -12.5], ['D.R. Congo', 25.0, -8.4], ['Tanzania', 33.4, -8.6], ['Malawi', 35.1, -13.2], ['Mozambique', 34.2, -16.2]] },
  rwanda: { focus: 'Rwanda', label: [29.8, -2.3],
    places: [['Volcanoes National Park', 29.55, -1.47], ['Kigali', 30.06, -1.95]],
    neighbours: [['Uganda', 29.95, -0.97], ['D.R. Congo', 28.75, -1.2], ['Tanzania', 31.15, -2.45], ['Burundi', 29.6, -2.98]] }
};
const merged = {};   // lake outlines (lon/lat), merged once
function lakesNear(box, proj) {
  const polys = [];
  for (const g of lakesGeo.geometries) {
    const Pg = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const p of Pg) {
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (const [x, y] of p[0]) { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
      if (maxx < box[0] || minx > box[2] || maxy < box[1] || miny > box[3]) continue;
      if ((maxx - minx) * (maxy - miny) < 0.0015) continue;
      polys.push(p);
    }
  }
  if (!polys.length) return '';
  const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };
  let out = '';
  for (const poly of pc.union(...polys.map(p => [p]))) {
    const ring = r => round(smooth(r.map(c => proj(c)), 0.7));
    const outer = ring(poly[0]); if (outer.length < 4 || area(outer) < 3) continue;
    const holes = poly.slice(1).map(ring).filter(h => h.length >= 4 && area(h) >= 6);
    const d = enc([outer, ...holes]); if (d) out += `<path d="${d}"/>`;
  }
  return out;
}
for (const [id, L] of Object.entries(LOC)) {
  const focus = topo.feature(atlas50, atlas50.objects.countries).features.find(f => f.properties.name === L.focus);
  const proj = d3.geoMercator().fitExtent([[PAD, PAD], [LW - PAD, LH - PAD]], focus);
  proj.clipExtent([[0, 0], [LW, LH]]);
  const gp = d3.geoPath(proj).digits(1);
  const inv = [proj.invert([0, LH]), proj.invert([LW, 0])];            // lon/lat window of the whole picture
  const box = [inv[0][0] - 0.5, inv[0][1] - 0.5, inv[1][0] + 0.5, inv[1][1] + 0.5];
  let land = '', ours = '', mine = '';
  const OURS = new Set(Object.keys(DEST));
  for (const f of topo.feature(atlas50, atlas50.objects.countries).features) {
    const raw = gp(f); if (!raw) continue; const d = recode(raw); if (!d) continue;
    const n = f.properties.name;
    if (n === L.focus) mine = `<path class="ocm-f" d="${d}"/>`;
    else if (OURS.has(n)) ours += `<path d="${d}"/>`;
    else land += `<path d="${d}"/>`;
  }
  const lakes = lakesNear(box, proj);
  const T = ([lon, lat]) => proj([lon, lat]).map(r1);
  const names = L.neighbours.map(([n, lon, lat]) => { const [x, y] = T([lon, lat]); return `<text class="ocm-n" x="${x}" y="${y}">${n}</text>`; }).join('') +
    (() => { const [x, y] = T(L.label); return `<text class="ocm-nf" x="${x}" y="${y}">${L.focus}</text>`; })();
  const pins = L.places.map(([n, lon, lat], i) => { const [x, y] = T([lon, lat]); return `<g transform="translate(${x} ${y})"><g class="ocm-pl" style="--i:${i}"><circle r="10"/><text y="4">${i + 1}</text></g></g>`; }).join('');
  const svg = `<svg class="ocm" viewBox="0 0 ${LW} ${LH}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">` +
    `<rect class="ocm-sea" width="${LW}" height="${LH}"/><g class="ocm-l">${land}</g><g class="ocm-o">${ours}</g>${mine}<g class="ocm-lk">${lakes}</g><g class="ocm-names">${names}</g>${pins}</svg>`;
  fs.writeFileSync(path.join(ROOT, `_src/partials/ocmap-${id}.html`), '<!-- generated by _tools/make-destmap.cjs: do not edit by hand -->\n' + svg + '\n');
  console.log(`ocmap-${id}.html`, (svg.length / 1024).toFixed(1) + ' KB', 'window', box.map(v => v.toFixed(1)).join(','));
}
