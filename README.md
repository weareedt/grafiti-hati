# Grafiti Hati · LiteraTUR

Phone web app for the Grafiti Hati show. Participants catch five inspirations around the venue, pick a pen name and build a pixel character that appears on the DAG wall. Text is in BM with an EN option.

## Layout

```
app/       the deployable site (plain HTML/CSS/JS, no build step)
  index.html, style.css, app.js   pages, styles, flow and copy (BM + EN in app.js)
  charengine.js                   pixel character engine
  stations.js                     the 5 stations in walking order: prompts, artist bios, map route
  ticket.js                       draws the final ticket picture (Tiket Sehala) on the phone
  sfx.js                          short synth sounds: button tap, CONTENG! spray, catch, 5/5 fanfare, find-me bus bell, ticket punch, error buzz
  dag.html, dag.js                DAG room screen: people who show their ticket and board a bus, traffic
  city.js                         draws the isometric KL city: shoplots, landmarks, LRT, streets (landmarks are real, their positions are approximate)
  floor.js                        the DAG floor: the wall's streets carried on, with the five-year walk painted on the road
  checks.js                       checks on every text, drawing and character (used by the phone and the wall); word lists
  control.html, control.js, console.css   staff control room, any device: status, today's counts, live screen pictures, links and QR, what the DAG laptop shows, entries, test run
  slots.js                        what plays in the DAG room, and for how long
  cats.js                         street cats in the DAG city
  light.js                        sun, shadows and street lamps over the DAG city, one day in 5 minutes (`dag.html?cahaya=0.72` holds one moment, 0 to 1)
  check.html                      backup for the control board: works only on the DAG laptop, no sign-in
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
- Control room: open the staff link `/control.html?key=…` once per browser (key: `STAFF_KEY` in `app/.env.local`, never in git). The key leaves the address bar and the browser stays staff. `firestore.rules` holds only the key's SHA-256 (hex, capitals); new key = new hash there, deploy the rules. The Google emails in `staff()` still work too.
- Each `dag.html` that is the front tab reports to the control room every 30 s (`screens` in the database): fps, size, errors and a small picture.
- Room laptop: open `/dag.html` full screen. It follows the control board (which session, which work) and shows at most the newest 60 people. `?sesi=sab-1` fixes one session, `&tahan` stays on Grafiti Hati, `?demo` shows 60 made-up people (`?demo=20` for another number). No rain by default (final scene); `&hujan` brings the afternoon rain back. The light still follows the time of day. With `?demo`, `&kering` brings the made-up people down to 20, and real test entries add on top. Sound: city traffic loops under the wall, and each Find me press plays a bling (`assets/traffic.mp3`, `assets/bling.mp3`).
- Every drawing shows on the stamp straight away. Staff can take one off on the control room (the stamp then shows the 1850 word).
- `/dag.html?demo` shows 60 made-up people plus the real entries of session `cuba` (`&sesi=` for another), so phones can be tried on the demo link.
- Groups: the printed QR (`/#welcome`) has no session. Guides open `/group.html` (no key) and press "New group starts now" before their group scans the QR; their page then lists only people who joined after that (`wall/main.from`). The DAG walls always show the newest 60 people, so an earlier group stays until newcomers replace them; made-up fillers top up to 20. The control board has the same button. Every press and undo is also kept in `groups` (`at`, `on`, `by`), so the control board's Groups panel lists when each group started. Nothing is deleted.
- Hide an entry on every screen on the control board. On this laptop only: double-click its ticket; `U` brings the last one back.
- If the control board cannot be used, open `/check.html` in a second window of the same browser on the room laptop.
- Tests: use the session `cuba`. The control board can delete everyone in it.
- Sharp picture: the DAG page is 3840 x 1700 real pixels. Press `T`: it says SHARP, or what to change. `T` again closes it.
- On the DAG screens: web page > OBS > Spout2 > Resolume, on Windows (planned, not tested there yet).
  - OBS: base and output size 3840 x 1700, 60 fps. Browser source 3840 x 1700, custom frame rate 60, "Shutdown source when not visible" and "Refresh browser when scene becomes active" off. Keys work through Interact.
  - Spout2 plugin ([obs-spout2-plugin](https://github.com/Off-World-Live/obs-spout2-plugin), the release that matches the OBS version): Tools > Spout Output Settings, start the output, AutoStart on.
  - Resolume: composition 3840 x 1700, 60 fps, the OBS Spout source at 100% size.
  - Areas (x, y, width x height): left wall 0, 0, 920 x 558; centre 920, 0, 1779 x 558; right 2699, 0, 1141 x 558; floor 916, 558, 1775 x 1142 (measured from the KK_DAG_loop30s reference video; the DAG mapping template `app/mapping-template.png`, shown under the test pattern, has 920, 1779).
  - `/check.html` cannot reach a wall inside OBS (another browser): use the control board.
- Shown straight from a browser instead: output 3840 wide, browser zoom 100%, full screen.
- Keys on the room laptop: `F` tests "find me", `T` checks if the projector picture is sharp, `U` brings back the last person taken off.
- The wall plays Grafiti Hati only. Other videos can be added to the list in `slots.js`.

## Setup

- GitHub: `weareedt/grafiti-hati` (private). `main` is the live branch.
- Vercel: project `grafiti-hati` in team `edt-projects`, root directory `app`. Live at https://grafiti-hati.vercel.app.
- Firebase: project `literatur-grafiti-hati` (owned by weareedt, Blaze plan), its `(default)` Firestore database in Singapore, and Storage for ticket pictures (`tiket/{date}/{pen name}-{uid}.png`, rules in `app/storage.rules`). Sign-in: anonymous. Deploy rules with `firebase deploy --only firestore:rules,storage --account weareedt@gmail.com` from `app/`. Moved here on 18 Dec 2026 from `grafiti-hati-literatur` (free plan, test data only, no longer used); before 17 Dec the data was in `mrc-photobooth`.

## Deploy

Push to `main` deploys the live site; any other branch gets a Vercel preview link. Firestore rules deploy with the Firebase CLI from `app/` (`firebase deploy --only firestore:rules`). When a change adds a field, deploy the rules before the site, or saves are refused. Secrets live in `app/.env.local`, which is never committed.
