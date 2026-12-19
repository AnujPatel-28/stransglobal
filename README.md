# Strans Global

Static catalog of industrial chemicals and ingredients. The site is ready to serve directly from `dist/`.

## Local review

Run `python -m http.server 8080 --directory dist --bind 127.0.0.1` and open http://127.0.0.1:8080/. Check the catalog JavaScript with `node --check dist/assets/catalog.js`.

## Cloudflare Pages

- Project and production branch — `stransglobal`, `main`
- Production address — https://stransglobal.pages.dev
- Root directory — repository root
- Output directory — `dist`
- No build command or dependencies are needed.

Only files under `dist/` are website assets. Keep credentials, hosting metadata and private client documents outside the repository.

## Content

- `dist/index.html` contains the page, sales contact placeholders and request form.
- `dist/assets/catalog.js` contains product data, filters, exports and quote drafts.
- `dist/assets/styles.css` and `dist/assets/Palette.css` set the layout and brand colours.

Replace the sales placeholders with approved details before directing customers to the site. The form prepares a draft for copying or download. A confirmed sales address in `data-sales-email` enables an email draft in the buyer’s mail application. No form data is automatically submitted.
