# Vacation Preview

Type a place — a city, region, or country — and get an instant vacation preview: live
weather, real things to do nearby, and traveler impressions.

**The point of this project: it's 100% static.** There is no backend, no API routes, no
serverless functions, and no committed secrets. Every data call happens straight from your
browser to free, public, keyless APIs. The whole thing builds down to plain HTML/CSS/JS and
can be hosted anywhere that serves static files — GitHub Pages, S3, a CDN, a USB stick.

## Stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/) for styling
- [Framer Motion](https://motion.dev/) for transitions and loading states
- No server, no database, no API keys — `npm run build` produces a static `dist/` folder

## APIs used (all free, keyless, CORS-enabled)

| Feature | API | Why |
| --- | --- | --- |
| Place search / geocoding | [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) | Free, no key, CORS-enabled, good disambiguation (admin region + country) |
| Weather (current + forecast) | [Open-Meteo Forecast API](https://open-meteo.com/) | Free, no key, CORS-enabled |
| Place description + hero image | [Wikipedia REST API](https://en.wikipedia.org/api/rest_v1/) | Free, no key, CORS-enabled (`origin=*`); also supplies the hero photo |
| Things to do nearby | [OpenStreetMap Overpass API](https://overpass-api.de/) | Free, no key, CORS-enabled; returns real, tagged points of interest (museums, viewpoints, historic sites, parks, beaches…) around the searched coordinates |
| Avatars for demo reviews | [DiceBear](https://www.dicebear.com/) | Free, no key, generated SVG avatars — no real people's photos used |

### About the "reviews"

There is no free, keyless, anonymous API for genuine traveler reviews. Rather than fake
real-looking data, the reviews section is clearly labeled **"Sample content — illustrative
demo reviews, not real traveler data"** in the UI. The text is generated deterministically
from the place name (same place → same reviews each time), so the demo feels alive without
pretending to be real.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL and search for any place (try the suggestion chips for a quick
demo).

## Building for production

```bash
npm run build
```

Outputs a fully static site to `dist/` — no server required. Preview it locally with:

```bash
npm run preview
```

## Deploying

A GitHub Actions workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))
builds the site and deploys `dist/` to GitHub Pages automatically on every push to `main`.
Enable it once in the repo: **Settings → Pages → Source → GitHub Actions**.

To deploy manually to any static host, the one command is:

```bash
npm run build
```

then upload the contents of `dist/` wherever static files are served.

## Notes

- `vite.config.ts` sets `base: '/vacation-preview/'` for GitHub Pages project-site routing.
  Change this if you deploy under a different path or a custom domain (use `base: '/'`).
- The Overpass API is a shared public service and can occasionally be slow or rate-limited;
  the app automatically retries against a couple of community mirrors before giving up.
