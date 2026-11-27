# Winkol

Winkol brings beer, wine, spirits, and bar essentials together in one storefront. Browse the catalog, compare pack sizes and reference prices, and try the shopping flow through simulated checkout.

## Run locally

Use Node.js 22 or later. The app has no package dependencies.

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000). To change ports, run `npm run dev -- --port 4173`.

## Project structure

| File or directory | What it contains |
| --- | --- |
| `index.html` | Frontend markup, CSS, and browser JavaScript |
| `api.mjs` | Catalog, PIN-code lookup, and simulated checkout |
| `karnataka-prices.json` and `bengaluru-beers.json` | Regional catalog data and reference prices |
| `drink-images.json`, `drinks/`, and `hero.webp` | Catalog and storefront images |
| `hero.png` | Original banner artwork |
| `dev.mjs` | Local HTTP server |
| `build.mjs` and `.openai/hosting.json` | Worker build and Sites hosting configuration |

The frontend uses same-origin requests to `GET /api/catalog`, `POST /api/location`, and `POST /api/checkout`. The local server and the hosted Worker use the same API handlers.

Run `npm run build` to generate `dist/server/index.js`. The catalog contains regional reference data, and checkout accepts demo orders without taking payments or arranging deliveries.

## Run the checks

Run `npm test` for the build, Worker routes, catalog and image integrity, PIN-code validation, and simulated checkout.

The browser checks use Python and Playwright. Run `python -m pip install playwright` and `python -m playwright install chromium`, then run `python test/browser_qa.py`. Set `WINKOL_CHROMIUM` to use an existing Chromium executable.
