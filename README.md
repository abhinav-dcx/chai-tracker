# Chai & Cigarette Tracker

A simple, beautiful frontend-only web app to track your daily chai and cigarette consumption. All data is stored locally in your browser using `localStorage` — nothing ever leaves your device.

## Features

- One-tap counters for chai and cigarettes (today's count)
- Configurable price per chai and per cigarette
- Lifetime stats: total chai, total cigarettes, days tracked, total money spent
- Per-day history (Today, Yesterday, and earlier dates)
- Keyboard shortcuts: press `C` for chai, `X` for cigarette
- Works offline, no backend, no build step

## Run

Just open `index.html` in your browser. That's it.

If you want to serve it locally (e.g. for clean URL behavior):

```bash
cd chai-cig-tracker
python3 -m http.server 8080
# then open http://localhost:8080
```

## Files

- `index.html` — markup
- `styles.css` — styling (dark theme, responsive)
- `app.js` — logic + `localStorage` persistence

## Storage

All state lives under the key `chai-cig-tracker:v1` in your browser's `localStorage`. To wipe everything, click "Clear All" inside the app, or clear the site data from your browser settings.
