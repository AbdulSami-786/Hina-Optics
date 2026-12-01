# Hina Optics website

React + Tailwind CSS (v4) + React Router. Orders, prescriptions, eye-test bookings and messages are sent through WhatsApp.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
```

## Things to set up first (src/config.js)

| Setting | What to do |
| --- | --- |
| `whatsapp` | Put the shop's WhatsApp number (digits only, with country code, e.g. `923001234567`). **Orders go to this number.** |
| `phoneDisplay`, `email`, `address`, `hours`, `mapQuery` | Real shop details (also drives the map on the Stores page). |
| `baseCurrency` | The currency your prices in `src/data/products.json` are written in. Visitors see them converted to their own currency. |
| `social` | Instagram / Facebook links. |
| `OFFERS`, `PROMO_TICKER` | Sample offer text — replace with real offers. |

Lens prices, contact-lens products and lens options live in `src/lib/catalog.js`. Prices in `products.json` are placeholders.

## Frames and photos

**Current products** are built from the photos in `public/hinaoptics/` (your finished photos). `python scripts/photo-cleanup/frame_hinaoptics.py` re-frames each one onto the same 4:3 white canvas with the logo in the same corner and saves it to `public/img/hinaoptics/`; then `node scripts/build-hinaoptics-catalog.mjs` rebuilds `src/data/extra-products.json` (edit its `ROWS` table for per-photo details and its `GROUPS` table to merge photos of the same frame into one product with colour options; prices are set at the top). The old catalogue is still in git history.

The notes below describe the older `npm run assets` workflow, which now only runs with `npm run assets -- --force`.

Raw photos go in `public/product/`, named `ModelName 1.jpg`, `ModelName 2.jpg` … Every **three** photos = one colour (front, angle, side).

`npm run assets` resizes them to web size (`public/img/`) and rebuilds `src/data/products.json`.
Colour names are in `scripts/colour-names.mjs`; shape / gender / material are at the top of `scripts/build-assets.mjs`.
After running it, re-apply any manual edits you made to `products.json` (it is regenerated).

## Features

- Home, Glasses, Sunglasses, Contact lenses, product pages with a step-by-step lens picker, basket, WhatsApp checkout, saved frames, eye-test booking, offers, stores, help, about, contact.
- Prescription page: upload a photo → text is read in the browser (Tesseract OCR) → SPH / CYL / AXIS / ADD / PD fields are filled automatically. The photo never leaves the device.
- Country detected from the visitor's IP (ipwho.is → ipapi.co → browser language). The flag + currency in the navbar can be changed manually. Live exchange rates from open.er-api.com with built-in fallback rates.
- Night mode (follows the device, remembered after the visitor chooses).
