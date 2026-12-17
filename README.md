# Grafiti Hati · LiteraTUR

Phone web app for the Grafiti Hati show. Participants catch five inspirations around the venue, pick a pen name and build a pixel character that appears on the DAG wall. Text is in BM with an EN option.

## Layout

```
app/       the deployable site (plain HTML/CSS/JS, no build step)
  index.html, style.css, app.js   pages, styles, flow and copy (BM + EN in app.js)
  charengine.js                   pixel character engine
  stations.js                     the 5 stations in walking order: prompts, artist bios, map route
  ticket.js                       draws the final ticket picture (Tiket Sehala) on the phone
  dag.html, dag.js                DAG room screen: people who show their ticket and board a bus, traffic, showcase loop
  city.js                         draws the isometric KL city: shoplots, landmarks, LRT, streets (landmarks are real, their positions are approximate)
  floor.js                        the DAG floor: the wall's streets carried on, with the five-year walk painted on the road
  checks.js                       checks on every text, drawing and character (used by the phone and the wall); word lists
  check.html                      staff page beside the wall: approve drawings, hide people
  db.js, firebase-config.js       saves participants to Firestore; falls back to this phone only when no config
  firestore.rules, firebase.json  Firestore rules and config
  assets/                         images the site uses
tests/     checks.test.mjs: run `node tests/checks.test.mjs`
design/    design work, not deployed
  room/                           DAG room mockup with real sizes (open index.html, set the wall height)
  avatars/, characters/           character art and sprite previews
  moodboard/                      moodboard PDF, pages and source images
  phone-pages/                    static phone screen mockups (BM and EN)
  meeting-15-dec.md               decisions and questions for the 15 Dec meeting
  map/                            map builder from OpenStreetMap: make_map.py (app/assets/map.png, route), labels.py
                                  (osm_*.xml cache is git-ignored; refetch from api.openstreetmap.org/api/0.6/map in 4 tiles)
  figjam-english-pass.js          one-off FigJam script
```

## Run locally

```
python3 -m http.server 5173 --bind 127.0.0.1 --directory app
```

Open http://127.0.0.1:5173. Saves go to the live database, also from localhost. Open `/?ujian` to test with saves kept on the phone only.

## Sessions and the DAG room

- One QR at the start, one per session: `https://grafiti-hati.vercel.app/?sesi=sab-1`. The session name is stored with every entry. Stations have no QR; people check in on the map.
- Unsent answers stay on the phone and are sent again when the signal returns or the page reopens.
- Room laptop: open `/dag.html` full screen. It shows the newest 20 people, or one session with `?sesi=sab-1`. `?demo` shows 20 made-up people.
- Drawings stay off the wall until staff approve them. Open `/check.html` in a second window of the same browser on the room laptop. Until then the stamp shows the person's 1850 word.
- Hide an entry: use `/check.html`, or double-click its ticket on the DAG wall. `U` brings the last one back. This is remembered on that computer only. To hide someone on every screen, set `hidden` to `true` on `participants/{id}` in the Firebase console (database `graffiti-hati`).
- Keys on the room laptop: `1` to `5` hold a slot (`1` is Grafiti Hati), `0` goes back to the loop, `F` tests "find me".
- The loop's order, times and video files are the `SLOTS` list at the top of `dag.js`.

## Setup

- GitHub: `weareedt/grafiti-hati` (private). `main` is the live branch.
- Vercel: project `grafiti-hati` in team `edt-projects`, root directory `app`. Live at https://grafiti-hati.vercel.app.
- Firebase: project `mrc-photobooth`, Firestore database `graffiti-hati` (never touch the `(default)` database, it belongs to another client).

## Deploy

Push to `main` deploys the live site; any other branch gets a Vercel preview link. Firestore rules deploy with the Firebase CLI from `app/` (`firebase deploy --only firestore:rules --project mrc-photobooth`). When a change adds a field, deploy the rules before the site, or saves are refused. Secrets live in `app/.env.local`, which is never committed.
