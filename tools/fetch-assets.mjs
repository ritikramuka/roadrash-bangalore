// Downloads CC0 PBR materials + HDRI skies from Poly Haven into public/tex
import fs from 'node:fs';
const H = { 'User-Agent': 'webgame-dev/0.1' };
const TEX = { asphalt: 'asphalt_02', worn: 'worn_asphalt', plaster: 'worn_plaster_wall', white: 'white_plaster_02', paver: 'concrete_pavers_02', concrete: 'concrete_wall_009', bark: 'bark_brown_02', shutter: 'painted_metal_shutter', tin: 'worn_corrugated_iron', leather: 'fabric_leather_02', ground: 'brown_mud_leaves_01' };
const HDR = process.argv.slice(2).length ? process.argv.slice(2) : ['belfast_sunset_puresky', 'kloppenheim_02_puresky', 'kloofendal_overcast_puresky'];
const get = async (u, f) => { if (fs.existsSync(f)) return; const r = await fetch(u, { headers: H, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(r.status + ' ' + u); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); };
fs.mkdirSync('public/tex', { recursive: true });
const jobs = [];
for (const [n, id] of Object.entries(TEX)) jobs.push((async () => { const j = await (await fetch('https://api.polyhaven.com/files/' + id, { headers: H })).json(); await Promise.all([['Diffuse', 'c'], ['nor_gl', 'n'], ['Rough', 'r']].map(([m, s]) => j[m] ? get(j[m]['1k'].jpg.url, `public/tex/${n}_${s}.jpg`) : console.log('no map', id, m, Object.keys(j).join()))); })().catch(e => console.log(id, e.message)));
for (const id of HDR) jobs.push((async () => { const j = await (await fetch('https://api.polyhaven.com/files/' + id, { headers: H })).json(); await get(j.hdri['2k'].hdr.url, `public/tex/${id}.hdr`); })().catch(e => console.log(id, e.message)));
await Promise.all(jobs); console.log('assets done');
