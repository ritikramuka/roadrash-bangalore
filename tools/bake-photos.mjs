// Finds CC-licensed, geotagged street photos along the route on Wikimedia Commons.
// `node tools/bake-photos.mjs`       -> writes .cache/photos/candidates.json + thumbs
// `node tools/bake-photos.mjs pick`  -> copies titles listed in tools/photo-picks.json to public/photos
import fs from 'node:fs';
const H = { 'User-Agent': 'webgame-dev/0.1' }, D = '.cache/photos'; fs.mkdirSync(D, { recursive: true }); fs.mkdirSync('public/photos', { recursive: true });
// Sequential and throttled: Commons rate-limits bursts. Responses are cached so reruns resume.
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (q) => { const f = `${D}/q_${Buffer.from(q.ggscoord || q.gsrsearch).toString('hex').slice(0, 80)}.json`; if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f));
  for (let t = 0; t < 4; t++) { try { const r = await fetch('https://commons.wikimedia.org/w/api.php?format=json&' + new URLSearchParams(q), { headers: H, signal: AbortSignal.timeout(20000) }); if (r.status === 429) { await sleep(1000 * Math.min(60, +(r.headers.get('retry-after') || 15))); continue; } const j = await r.json(); if (!j.error) { fs.writeFileSync(f, JSON.stringify(j)); await sleep(1500); return j; } } catch {} await sleep(5000); } console.log('gave up', q.ggscoord || q.gsrsearch); return {}; };
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const info = (j) => Object.values(j.query?.pages ?? {}).filter(p => p.imageinfo).map(p => { const i = p.imageinfo[0], m = i.extmetadata || {}; return { title: p.title, thumb: i.thumburl, page: i.descriptionurl, w: i.width, h: i.height, mime: i.mime, lic: strip(m.LicenseShortName?.value), licUrl: m.LicenseUrl?.value, by: strip(m.Artist?.value).slice(0, 60), lat: +m.GPSLatitude?.value || p.coordinates?.[0]?.lat, lon: +m.GPSLongitude?.value || p.coordinates?.[0]?.lon, date: strip(m.DateTimeOriginal?.value).slice(0, 10) }; });
const props = { action: 'query', prop: 'imageinfo|coordinates', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '960' };
if (process.argv[2] !== 'pick') {
  const r = JSON.parse(fs.readFileSync('public/data/route.json')), seen = new Map(), k = Math.PI / 180, R = 6378137, jobs = [];
  for (let i = 0; i < r.pts.length / 2; i += 350) { const la = r.origin[0] - r.pts[2 * i + 1] / (k * R), lo = r.origin[1] + r.pts[2 * i] / (k * R * Math.cos(r.origin[0] * k)); jobs.push({ ...props, generator: 'geosearch', ggscoord: `${la}|${lo}`, ggsradius: '450', ggslimit: '50', ggsnamespace: '6' }); }
  for (const s of ['Bangalore auto rickshaw traffic', 'Old Madras Road Bangalore', 'Indiranagar metro Bangalore', 'Halasuru Bangalore', 'Tin Factory Bangalore', 'Trinity Circle Bangalore', 'Bengaluru traffic road', 'Swami Vivekananda Road metro Bangalore']) jobs.push({ ...props, generator: 'search', gsrsearch: s + ' filetype:bitmap', gsrnamespace: '6', gsrlimit: '30' });
  let n = 0; const work = async () => { while (n < jobs.length) { const j = jobs[n++]; for (const p of info(await api(j))) seen.set(p.title, p); } };
  await work();
  const c = [...seen.values()].filter(p => p.w > p.h * 1.15 && p.w >= 1200 && /jpe?g/.test(p.mime) && /^(CC|Public|CC0)/i.test(p.lic) && !/NC|ND/.test(p.lic) && !/interior|massala|coffee|pizza|cake|chocolate|train-the|reeth|ghee|statue|ticket|sculpture/i.test(p.title));
  fs.writeFileSync(D + '/candidates.json', JSON.stringify(c, null, 1)); console.log(seen.size, 'found', c.length, 'usable'); c.forEach((p, i) => console.log(i, p.title.slice(5, 85), p.lic, p.lat ? 'geo' : '-'));
} else {
  const c = JSON.parse(fs.readFileSync(D + '/candidates.json')), picks = JSON.parse(fs.readFileSync('tools/photo-picks.json')), out = [];
  for (const [n, k2] of picks.entries()) { const p = c.find(x => x.title === k2.title); await sleep(1500); const r = await fetch(p.thumb, { headers: H }); if (!r.ok) { console.log(r.status, p.title); continue; } fs.writeFileSync(`public/photos/${n}.jpg`, Buffer.from(await r.arrayBuffer())); out.push({ src: `photos/${n}.jpg`, ...k2, by: p.by, lic: p.lic, licUrl: p.licUrl, page: p.page, lat: k2.lat ?? p.lat, lon: k2.lon ?? p.lon, date: p.date }); }
  fs.writeFileSync('public/data/photos.json', JSON.stringify(out, null, 1)); console.log(out.length, 'photos baked');
}
