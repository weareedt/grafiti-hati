# Grafiti Hati · LiteraTUR

Phone web app for the Grafiti Hati show. Participants catch five inspirations around the venue, pick a pen name and build a pixel character that appears on the DAG wall. Text is in BM with an EN option.

## Layout

```
app/       the deployable site (plain HTML/CSS/JS, no build step)
  index.html, style.css, app.js   pages, styles, flow and copy (BM + EN in app.js)
  charengine.js                   pixel character engine
  db.js, firebase-config.js       saves participants to Firestore; falls back to this phone only when no config
  firestore.rules, firebase.json  Firestore rules and config
  assets/                         images the site uses
design/    design work, not deployed
  avatars/, characters/           character art and sprite previews
  moodboard/                      moodboard PDF, pages and source images
  phone-pages/                    static phone screen mockups (BM and EN)
  map/                            map builder from OpenStreetMap: make_map.py (app/assets/map.png, route), labels.py
                                  (osm_*.xml cache is git-ignored; refetch from api.openstreetmap.org/api/0.6/map in 4 tiles)
  figjam-english-pass.js          one-off FigJam script
```

## Run locally

```
python3 -m http.server 5173 --bind 127.0.0.1 --directory app
```

Open http://127.0.0.1:5173. Without a Firebase config the app saves to the phone only (test mode).

## Setup

- GitHub: `weareedt/grafiti-hati` (private). `main` is the live branch.
- Vercel: project `grafiti-hati` in team `edt-projects`, root directory `app`. Live at https://grafiti-hati.vercel.app.
- Firebase: project `mrc-photobooth`, Firestore database `graffiti-hati` (never touch the `(default)` database, it belongs to another client).

## Deploy

Push to `main` deploys the live site; any other branch gets a Vercel preview link. Firestore rules deploy with the Firebase CLI from `app/`. Secrets live in `app/.env.local`, which is never committed.
