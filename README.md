# Strans Global

React renders the site to static HTML at build time and hydrates each page in the browser. Run `python -m http.server 4174 --directory dist --bind 127.0.0.1` from this folder and open [the local site](http://127.0.0.1:4174/). Serve the site at the domain root.

## Site map

- `/` brings together the interactive material gallery, product categories, company introduction and selected industries.
- `/products/` supports product names, alternate spellings, HS codes, industries, category filters and CSV downloads. Filtered views have shareable URLs.
- `/products/{minerals,inorganic,organic,specialty}/` lists each category.
- `/products/{product-slug}/` shows product details, industries, related products and prefilled quote or data sheet requests.
- The previous URLs for calcium carbonate, citric acid, soda ash, kaolin and bentonite show the distinct grades together.
- `/industries/` and `/industries/{industry-slug}/` lead from an application to relevant products.
- `/about/` describes the company and answers buyer questions.

## Content and review

The 38 client records supply the eight-digit Indian codes, packing, target industries and preliminary DG screening labels. Other entries retain previous catalog data where available. The [reference brochure](https://www.jaydinesh.com/wp-content/uploads/2025/05/JDC-Brochure-new-PDF.pdf) informed the grade distinctions. Its supplier details and specifications are not Strans Global claims. The enhanced scavenger, powdered sorbitol and other separately named grades remain distinct. Review the proposed classifications of legacy products and the illustrative [material artwork](scripts/art-direction.md) with the client before publishing. Confirm specifications, codes and DG status independently before using them for trade or shipping.

Enquiries are local drafts. Until the business confirms a sales address, the form supports copying and downloading only. To enable a mail app draft, set `data-sales-email` in `app/src/layout.jsx` and rebuild. Direct submission needs a separate endpoint.

## Editing

- Product records, category names, slugs and CSV formatting live in `dist/assets/catalog-data.js`.
- React components and routes live in `app/src/`. `app.jsx` defines the routes, `layout.jsx` contains navigation and enquiry markup, `products.jsx` handles product listings and detail pages, and `server.jsx` writes HTML and metadata.
- Shared styles and the WebGL, scrolling and enquiry helpers live in `dist/assets/`. Treat `app.js`, `gallery.js` and `industry-studio.js` as generated bundles. Keep the source assets in place when rebuilding.
- From the repository root, use Node 22 or newer and run `npm ci --prefix app`, `npm run build --prefix app` and `npm test --prefix app`. For the browser checks, set `CHROMIUM_PATH` to a local Chromium executable or install Playwright Chromium, then run `npm run test:browser --prefix app`. The existing `node scripts/build-product-pages.cjs` command also builds the entire React site. Commit the updated static HTML, bundles, images and CSV with source changes.


## Cloudflare Pages

- Project and production branch — `stransglobal`, `main`
- Production address — https://stransglobal.pages.dev
- Deployment method — Direct Upload from the repository root
- Production command — `npx wrangler pages deploy dist --project-name=stransglobal --branch=main`
- Rebuild locally before uploading `dist`. No server-side React process is needed on the host.

Only files under `dist/` are website assets. Keep credentials, hosting metadata and private client documents outside the repository.

## Homepage animation

Edit the material chapters and buyer questions in `app/src/home.jsx` and metadata in `app/src/server.jsx` and `app/src/app.jsx`.

`dist/assets/studio.js` generates four WebGL sculptures and orbital fragments. `home.js` controls scene changes, motion preferences, smooth scrolling and section entrances. The local Lenis 1.3.17 bundle is used on the homepage and industry pages. Its license is in `dist/assets/lenis-LICENSE.txt`. Touch scrolling stays native. The homepage gallery uses each category’s scroll position to control the sculptures, fragments and backdrop. Reduced motion and missing WebGL use still images. To refresh the four gallery stills after changing the models, set `CHROMIUM_PATH` to your Chromium executable and run `node app/render-range.cjs` from the root. Cross-document transitions use CSS with ordinary navigation as the fallback.

See [homepage content priorities](review/homepage-seo.md) for next steps.

## Company and editorial pages

- `/quality/` covers technical and safety data sheets, batch analysis and packing.
- `/insights/` links to three guides in `app/src/editorial.jsx`. Each guide links to records in the product catalog.
- `/careers/` describes areas of work and links to the careers topic on `/contact/`.
- `/contact/` prepares general, export, supplier and career messages for copying or download. It does not submit personal details to a backend.
- `/enquiry/` uses the same quote form as the product dialog. The quick enquiry in the footer carries the product name into the quote dialog.
- `/products/` offers a visual grid and a comparison list. The view preference is stored for the current tab. Each product has an original 3D illustration. The shapes and colours are artistic interpretations and do not specify physical appearance or molecular structure.

Company pages, shared navigation and footer styles live in `dist/assets/edition.css`.

## Industry artwork

The homepage industry gallery at `/#applications` features eight entries selected in `app/src/home.jsx`. The gallery uses `dist/assets/exhibition.js` for gestures and scroll positions. It loads the Three.js studio from `app/src/sculptures.js` as the section approaches. The same poses place the images and links when WebGL is unavailable. Reduced motion keeps the stills and lets visitors change the selection manually.

The homepage quality guide at `/#quality` uses `dist/assets/inspection.js` to animate the illustrated sheets in `app/src/quality-studio.js`. The illustration uses abstract marks with no product measurements or batch results. Run `node app/render-quality.cjs` after rebuilding the studio to update the three stills for reduced motion or unavailable WebGL. The request button opens a draft for the chosen document. A certificate of analysis is requested subject to availability.

Every industry in the product records has a profile in `app/src/sectors.js`. `app/src/industries.jsx` renders the searchable directory, featured sculpture, buying notes and product links. The directory accepts both product and industry names.

The original three-dimensional illustrations use Three.js geometry in `app/src/sculptures.js`. The separate studio bundle loads only when the scene is visible and motion is enabled. The prerendered image also supports devices without WebGL. Rebuild stills with `npm run render --prefix app` after installing Playwright Chromium or setting `CHROMIUM_PATH`. Pass individual slugs after `--` to update just those images. Then run the build and tests again.

## Product illustrations

The homepage introduction at `/#company` draws a draggable globe using `dist/assets/globe.js`. The arcs illustrate sourcing, without assigning customers or shipping destinations. To refresh the reduced-motion and no-script image, run `node app/render-globe.cjs` with the same Chromium setup. The coastline intervals in `dist/assets/coastlines.json` come from Natural Earth via world-atlas 2.0.2 (see `dist/assets/world-atlas-LICENSE.txt`). Recreate them if needed with `node app/coastlines.cjs path/to/land-50m.json` using the file from that package. Run the site build after editing the globe or gallery scripts to refresh the versioned gallery bundle.

The gallery and product layouts live in `dist/assets/materials.css`. Each permanent product slug has an entry in `dist/assets/studies.js` for the geometry, colour and form of its illustration. `dist/assets/exhibit.js` uses the WebGL renderer in `dist/assets/studio.js` for product previews and the interactive viewer. Stills are served even without WebGL or JavaScript.

To rebuild the WebP files in `dist/assets/materials/`, use the dependencies installed in `app` and a local Chromium browser. Set `CHROMIUM_PATH` if your Chromium executable is outside the Playwright cache. Run `node scripts/render-materials.cjs` for all products or pass selected slugs, for example `node scripts/render-materials.cjs quartz-powder`. Rebuild the HTML and run the verifier after adding a product. It checks that each record has its own render and that the gallery and detail page agree.

Before launch, obtain approved sales and office information, verified certifications and any real vacancies or events. The generated laboratory scene is illustrative. No people, company history, facilities or contact details from the reference site are attributed to Strans Global.
