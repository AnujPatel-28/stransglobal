# Strans Global

Static catalog of industrial chemicals and ingredients. The site is ready to serve directly from `dist/`.

## Local review

Run `python -m http.server 8080 --directory dist --bind 127.0.0.1` and open http://127.0.0.1:8080/. Check the catalog JavaScript with `node --check dist/assets/catalog.js`.

## Cloudflare Pages

- Project and production branch — `stransglobal`, `main`
- Production address — https://stransglobal.pages.dev
- Deployment method — Direct Upload from the repository root
- Production command — `npx wrangler pages deploy dist --project-name=stransglobal --branch=main`
- No production build command or site dependencies are needed.

Only files under `dist/` are website assets. Keep credentials, hosting metadata and private client documents outside the repository.

## Content

- `dist/index.html` contains the page, sales contact placeholders and request form.
- `dist/assets/catalog-data.js` contains the product names, categories and detail-page copy.
- `dist/assets/catalog.js` handles catalog search, filters and CSV exports.
- `dist/assets/enquiry.js` handles quote and data sheet requests.
- `dist/assets/styles.css` and `dist/assets/Palette.css` set the layout and brand colours.

Run `node scripts/build-product-pages.cjs` after editing catalog data, the footer or the enquiry form. Commit the generated directory and detail pages under `dist/products/` with their source changes.

Replace the sales placeholders with approved details before directing customers to the site. The form prepares a draft for copying or download. A confirmed sales address in `data-sales-email` enables an email draft in the buyer’s mail application. No form data is automatically submitted.
