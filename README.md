# Swalpa Adjust

A street-racing brawler in auto-rickshaws, on real Bengaluru roads. Browser game, Three.js, no backend.

```
npm install
npm run dev      # http://localhost:5199
npm run build    # static site in dist/
```

## Controls
WASD / arrows drive · Q / E swing left / right · Shift filter coffee boost · L high beam · Space horn · C camera · M mute · Esc pause. Gamepads work too.

## Where the real world comes from
| Layer | Source | Licence |
|---|---|---|
| Road curves, building footprints, metro line, junctions | OpenStreetMap (Overpass) | ODbL, attribution required |
| Slopes | Terrain Tiles on AWS | open, see Mapzen attribution |
| Materials, skies | Poly Haven | CC0 |
| People, walk cycles, cow | Microsoft Rocketbox | MIT |
| Autos, cars, bus, scooter, bike, cart, garbage truck | Sketchfab authors, listed in `MODELS` in `src/content.js` | CC BY 4.0, credited in-game |
| Jacaranda tree | Poly Haven | CC0 |
| Upper-floor facades | ambientCG | CC0 |
| Street photos in the HUD | Wikimedia Commons | CC BY / BY-SA / CC0, credited in-game |
| Building facades in `public/real/` | Straightened from KartaView street-level photos of this route (sequence 3234629, Nov 2020) and two Commons photos by Rameshng | CC BY-SA 4.0 / 3.0. The edited textures stay under the same licence |
| More street photos (optional) | Mapillary | CC BY-SA, needs a free token |

Everything is baked into `public/`, so the game makes no API calls and has no usage bill.

- `npm run bake:map` rebuilds the route (delete `.cache/` for fresh data)
- `node tools/fetch-assets.mjs` re-downloads materials and skies
- `MAPILLARY_TOKEN=... npm run bake:mapillary` adds photos every ~150 m

Why not Google Maps: its coverage table lists no 3D for India, and its policies do not allow storing imagery or building 3D models from it.

## Where to edit
`src/assets.js` model loading, people rigs, dirt shader · `src/traffic.js` traffic and police · `src/fx.js` ambient occlusion, wet reflections, sun shafts, grading · `src/content.js` jokes, rivals, weapons, shop signs, routes · `src/main.js` rules, physics, AI · `src/world.js` city · `src/vehicles.js` models · `src/textures.js` facades

`tools/realism/` holds the one-off scripts that converted the downloaded models into `public/`. They are a record: they expect the original downloads in a `work/` folder that is not included.

Not real: heights where the map has none, buildings filling gaps in the map, lane layout, shop names, bus and police liveries.
