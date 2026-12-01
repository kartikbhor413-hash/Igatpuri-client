# Nature’s Trail Stays SEO report

December 1, 2026. Reviewed the homepage, reservation page, branded 404, Vite and React source, build scripts, image assets, and the Cloudflare Workers Static Assets responses.

## Current findings and changes

| Check | Result |
| --- | --- |
| Live indexing | Both public pages return HTTP 200 and specify `noindex, follow`. They omit canonical tags. The public robots file allows crawling but has no sitemap directive, and the sitemap URL returns HTML. These responses match the earlier preview build. |
| Production build | `npm run build` now generates indexable HTML for the homepage and reservation page, including self-referencing HTTPS canonicals, social URLs, a two-entry XML sitemap, and a robots file that advertises the sitemap. `npm run build:preview` explicitly produces noindex output even if the production origin is set. |
| Metadata and keywords | The homepage continues to target “5 BHK villa in Igatpuri” and now mentions weekend stays, Maharashtra, and direct enquiries in its description. The reservation page has dedicated booking metadata. Existing Open Graph and Twitter metadata provide share images and alt text. |
| Local business | Homepage `WebSite` and `LodgingBusiness` JSON-LD includes the public contact details, locality, amenities, Instagram, and the verified Google Maps pin. The lodging entity now also references its canonical homepage. |
| HTML, images, and performance | Pre-rendered headings, navigation, villa content, booking links, and photo alt text are available directly in HTML. Existing responsive WebP and lazy loading remain in use. The responsive hero keeps high fetch priority and the logo preload now uses default priority. |
| Routing and security | The live `/reserve` alias redirects to `/reserve/`. A missing live path returns the homepage with HTTP 200. The build includes a noindex branded 404 page. The current changes preserve the hardened CSP and all six security headers. |

Current changes affect `package.json`, `index.html`, `scripts/seo-config.mjs`, `scripts/render-seo.mjs`, `scripts/audit-seo.mjs`, and this report, renamed to `SEO_REPORT.md`. The prior Google Maps update is used by the navigation, footer, and structured data.

The broad queries “villas in Igatpuri”, “best villas in Igatpuri”, and “luxury villa in Igatpuri” can be tracked in Search Console alongside the specific villa and brand terms. Page copy describes the property using its verified details.

## Current test results

- Lint and the production and preview builds passed. The production audit checked three pages and 20 internal links, including URL fragments, structured data, HTML heading order, image attributes, social metadata, CSP, and asset integrity.
- The production sitemap parsed as XML and contained exactly the home and reservation URLs. A preview built with the production origin and a test verification token still omitted both the sitemap and verification tag. The token appeared only on the homepage in the production test build. The final local build excludes the fixture token.
- Raw HTTP responses from the local build contained crawlable home content, the gallery and reservation WhatsApp link, the expected canonicals, and the sitemap reference in robots.txt.
- Chrome checks at 1440 px and 390 px passed for responsive hero image selection, navigation, intro animation, galleries, the room viewer, and reservation controls. The WhatsApp link decoded to the selected dates and guest count. Chrome reported zero console errors, CSP violations, or failed network requests, including with a simulated Cloudflare Analytics beacon.
- Current production field Core Web Vitals, Search Console ownership, and actual Google indexing remain unverified. Earlier lab measurements are included below for reference.

## Previous SEO issues

- The homepage title omitted Igatpuri. The reservation and 404 pages lacked descriptions and social preview metadata. The homepage used a relative logo URL for social previews.
- The built HTML contained an empty React root. Crawlers and visitors needed JavaScript to see villa content, links, headings, gallery images, or booking information.
- The homepage JSON-LD described website development and included unrelated pricing and developer contact information. It did not describe the villa.
- The project had no verified production origin, canonical tags, sitemap, robots file, or automated SEO checks. Reservation links alternated between two URL spellings.
- The responsive hero already used WebP and most gallery images had lazy loading. Gallery and room views nevertheless used full-size JPEGs as thumbnails, some recorded image dimensions were incorrect, and some photos had generic or empty descriptions.
- Every page initialized a shared client bundle that included the homepage animation library. The homepage intro depended on JavaScript before visitors could see the hero, and the portal and cursor each scheduled frames while idle.

## Fixed SEO issues

- Pre-rendered the real React components for all three routes during the build. The published HTML contains the copy, links, headings, images, and WhatsApp contact option. React hydrates those same components for calendar inputs, lightboxes, and animations.
- Added unique title, description, heading and social metadata for the homepage, reservation page, and custom 404. The configured HTTPS production origin supplies absolute canonical URLs and social-image URLs. The custom 404 carries a noindex directive and stays out of the sitemap.
- Added homepage WebSite and LodgingBusiness JSON-LD using the villa’s published name, locality, contact details, amenities, and Instagram URL. The build keeps unverified occupancy, address details, coordinates, prices and ratings out of the markup. [Schema.org LodgingBusiness](https://schema.org/LodgingBusiness)
- Added a single main landmark per page, proper heading nesting, link-based navigation with real fragment destinations, and descriptive photo alt text. Copy now explicitly identifies Igatpuri, Nashik district, the indoor pool, and the villa’s use for family and weekend stays. Amenities, design palette, gallery and booking options remain in place.
- Added responsive WebP derivatives for the gallery, room carousel, hero and booking artwork. Full-resolution photographs remain available for the lightboxes and all originals are preserved. Hero images load eagerly with matching responsive preloads. Below-the-fold photos use lazy loading and intrinsic dimensions.
- Split client code by route. The reservation and 404 pages can load without the homepage animation chunk. The shorter branded entrance starts in CSS, the button and portal motion remain interactive, and cursor and portal paints are scheduled as needed. The layout passed horizontal-overflow checks at 320, 390 and 1440 CSS pixels.
- Added static asset alias redirects and scoped caching. Hashed bundles use immutable cache headers, photos use a one-day browser TTL, and crawler metadata uses a five-minute TTL. Additional Google analytics origins are allowed only in a build configured for GA4. [Cloudflare Workers static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)

## Files changed in the earlier SEO implementation

| Area | Files |
| --- | --- |
| HTML templates | `index.html`, `reserve/index.html`, `404.html` |
| Build and SEO tooling | `package.json`, `vite.config.ts`, `scripts/seo-config.mjs`, `scripts/render-seo.mjs`, `scripts/generate-sitemap.mjs`, `scripts/audit-seo.mjs` |
| Routing and shared data | `src/main.tsx`, `src/routes.ts`, `src/entry-static.tsx`, `src/config.ts`, `photos.json` |
| Components | `src/components/Home.tsx`, `Chapters.tsx`, `Cursor.tsx`, `ExploreIgatpuri.tsx`, `Footer.tsx`, `Gallery.tsx`, `HeroCopy.tsx`, `NotFound.tsx`, `Page.tsx`, `Portal.tsx`, `Preloader.tsx`, `Ready.tsx`, `Reserve.tsx`, `RoomCarousel.tsx`, `VillaShowcase.tsx` |
| Styles | `src/styles/global.css` and the CSS modules for ExploreIgatpuri, HeroCopy, Nav, NotFound, Portal, and Preloader |
| Static deployment files | `public/_headers`, `public/_redirects` |
| Photo assets | `public/photos/photo-*-*.webp` (39 derivatives), `hero-villa-720.webp`, `hero-villa-1093.webp`, `booking-villa-960.webp`, `booking-villa-1671.webp`, `villa-social.jpg` |

## Historical lab performance

Three uncached homepage navigations per version in headless Chrome 158 on Windows. Both versions used local HTTP with gzip for HTML, JS and CSS, a 390 × 844 CSS-pixel viewport at DPR 2, 4× CPU slowdown, 150 ms emulated network latency, and 1.6 Mbps download. Third-party requests were blocked, including Google Fonts. Results are local lab observations and vary with the host and browser.

| Homepage metric | Previous median | Current median | Target |
| --- | ---: | ---: | ---: |
| First Contentful Paint | 4.53 s | 0.75 s | — |
| Largest Contentful Paint | 5.12 s | 0.84 s | ≤ 2.5 s |
| Cumulative Layout Shift | 0.0000 | 0.0004 | ≤ 0.1 |

| Measured asset bytes | Previous | Current | Change |
| --- | ---: | ---: | ---: |
| Mobile hero photo | 368,428 | 180,590 | −51.0% |
| Desktop hero photo | 461,596 | 364,148 | −21.1% |
| Mobile booking photo | 166,706 | 133,876 | −19.7% |
| Desktop booking photo | 396,940 | 310,836 | −21.7% |
| All 13 gallery images, 768 px derivatives compared with original JPEGs | 2,914,330 | 1,167,450 | −59.9% |
| Reservation route JavaScript, sum of Vite-reported gzip chunks | 127.68 kB | 74.79 kB | −41.4% |

Asset totals describe files or route chunks. Individual users download image candidates based on viewport and density.

### Earlier functional validation

- TypeScript, Vite production output, lint and whitespace checks passed. The build audit checked three routes and 20 internal links, including fragment targets. It also checked heading order, alt text, local asset references, metadata, robots directives, redirects, and sitemap membership.
- A local fixture exercised the production-origin and optional Google-tag branches. The generated sitemap contained exactly the homepage and reservation URLs.
- Desktop and mobile headless Chrome checks covered responsive hero sources, homepage HTML with JavaScript disabled, a direct gallery fragment, opening and closing the lightbox, selecting arrival and departure dates, changing guest count, and constructing the WhatsApp message. A local server exercised the branded 404 and reservation aliases.
- Reservation interaction timing was sampled using Chrome Event Timing for scripted date and guest controls. The sampled maximum was 16 ms. This small lab sample does not supply field INP.

## Remaining issues and targets

- Deploy the production build to fix the live indexing directives. Configure the existing Worker to serve the branded 404 with HTTP 404, then confirm the production status codes and headers.
- The Lighthouse SEO 100 and Performance, Accessibility and Best Practices 95+ goals remain unmeasured. The Lighthouse package was unavailable in this environment. Field LCP, CLS, and INP require traffic on the deployed origin. The report makes no estimated score or ranking claims.
- Median lab LCP met the 2.5 s target. The three current samples were 4.27 s, 0.84 s, and 0.84 s, so the slowest run exceeded the target. Production CDN latency, browser mix, and the external font can change results. Verify the final URL with PageSpeed Insights after deployment.
- Special Google vacation-rental results have separate eligibility and property-data requirements. Confirm the full address, maximum occupancy, and the owner’s Hotel Center eligibility before adding that markup. Keep the property name, contact details, map pin, and canonical URL consistent across the website and any owner-managed business listing. [Google vacation rental structured data](https://developers.google.com/search/docs/appearance/structured-data/vacation-rental)

## Google indexing configuration

| Build setting | Purpose |
| --- | --- |
| `SEO_SITE_URL` | Optional production URL override. The production build defaults to `https://igatpuristay.com` for canonical URLs, social image URLs, JSON-LD identifiers and the sitemap. |
| `SEO_GOOGLE_VERIFICATION` | Optional Search Console HTML-tag token. A DNS-verified Domain property does not need this setting. |
| `SEO_GA_MEASUREMENT_ID` | Optional GA4 web-stream ID. Configure only after the owner has decided how analytics and any applicable consent requirements will be handled. The integration is disabled when this variable is unset. |

Store these in Cloudflare’s production build environment or a local ignored `.env.production.local`. [Search Console verification](https://support.google.com/webmasters/answer/9008080)

## Manual deployment steps

1. On production, use Node.js 24, `npm ci`, and `npm run build`. Use `npm run build:preview` for preview deployments. Verify that any production `SEO_SITE_URL` override matches the canonical hostname.
2. Upload only `dist` with the existing Cloudflare Worker. Configure the existing asset handler with `not_found_handling = "404-page"`. Retain the custom domain, DNS, and SSL settings. [Workers custom 404 setup](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)
3. Confirm that the homepage and reservation page return HTTP 200 and are indexable. Check the reservation alias, branded HTTP 404, canonical tags, security headers, `robots.txt`, and XML response for `/sitemap.xml`. Run `npm run seo:audit` to recheck the production build files locally.

## Google Search Console setup

1. In Search Console, add the **URL prefix** property `https://igatpuristay.com/`. Select **HTML tag** verification and copy the tag's `content` value into `SEO_GOOGLE_VERIFICATION`. This method works without DNS changes. [Search Console verification](https://support.google.com/webmasters/answer/9008080)
2. Build and deploy through the approved process with that value. Confirm the verification meta tag appears in the live homepage source, select **Verify**, and keep the configured token in subsequent deployments.
3. Under **Sitemaps**, submit `https://igatpuristay.com/sitemap.xml`. Confirm that Search Console processes it successfully. [Google sitemap documentation](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
4. Inspect the homepage and reservation URL with **URL Inspection**, run the live test, then request indexing after the pages pass. Monitor Page Indexing, Performance, and Core Web Vitals as Google collects data. [Google recrawl instructions](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

The changes remain local. No repository push, DNS change, or deployment was made.
