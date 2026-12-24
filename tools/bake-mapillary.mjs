// Optional: adds real street-level photos every ~150 m from Mapillary (CC BY-SA 4.0).
// 1. Create a free token at https://www.mapillary.com/dashboard/developers
// 2. MAPILLARY_TOKEN=... npm run bake:mapillary
// The token is only used here at bake time. It is never shipped to the browser.
import fs from 'node:fs';
const TOK = process.env.MAPILLARY_TOKEN; if (!TOK) { console.error('Set MAPILLARY_TOKEN first (free): https://www.mapillary.com/dashboard/developers'); process.exit(1); }
const r = JSON.parse(fs.readFileSync('public/data/route.json')), k = Math.PI / 180, R = 6378137, N = r.pts.length / 2, f = 'public/data/photos.json';
const old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)).filter(p => !p.mapillary) : [], out = [];
const ll = i => [r.origin[0] - r.pts[2 * i + 1] / (k * R), r.origin[1] + r.pts[2 * i] / (k * R * Math.cos(r.origin[0] * k))];
fs.mkdirSync('public/photos', { recursive: true });
for (let i = 40; i < N - 10; i += 75) {
  const [la, lo] = ll(i), [lb, lc] = ll(i + 5), head = (Math.atan2((lc - lo) * Math.cos(la * k), lb - la) / k + 360) % 360, e = .00028;
  const u = new URL('https://graph.mapillary.com/images'); u.search = new URLSearchParams({ fields: 'id,thumb_1024_url,computed_geometry,compass_angle,captured_at,creator,is_pano', bbox: [lo - e, la - e, lo + e, la + e].join(','), limit: '40' });
  const res = await fetch(u, { headers: { Authorization: `OAuth ${TOK}` }, signal: AbortSignal.timeout(20000) }); if (!res.ok) { console.error('Mapillary', res.status); if (res.status === 401 || res.status === 403) process.exit(1); continue; }
  const turn = a => Math.abs(((a - head + 540) % 360) - 180), best = ((await res.json()).data ?? []).filter(p => !p.is_pano && p.thumb_1024_url).sort((a, b) => turn(a.compass_angle) - turn(b.compass_angle) || b.captured_at - a.captured_at)[0]; if (!best) continue;
  const src = `photos/m${best.id}.jpg`; fs.writeFileSync('public/' + src, Buffer.from(await (await fetch(best.thumb_1024_url)).arrayBuffer()));
  out.push({ src, s: i * r.step, mapillary: true, title: `Mapillary ${best.id}`, cap: `This exact spot, ${new Date(best.captured_at).getFullYear()}`, by: best.creator?.username ?? 'Mapillary contributor', lic: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', page: `https://www.mapillary.com/app/?pKey=${best.id}` }); process.stdout.write('.');
}
fs.writeFileSync(f, JSON.stringify([...old, ...out], null, 1)); console.log(`\n${out.length} Mapillary photos added`);
