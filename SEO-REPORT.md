# Nature’s Trail Stays SEO report

December 1, 2026. Scope covers the existing Vite and React website, including the homepage, reservation page, custom 404, React components, CSS, animation code, booking flow, image manifest, public images, package and TypeScript configuration, and Cloudflare Pages static rules. The repository contains no video files or video embeds.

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
- Added Cloudflare Pages alias redirects and scoped caching. Hashed bundles use immutable cache headers, photos use a one-day browser TTL, and crawler metadata uses a five-minute TTL. HTML keeps the Pages default. Existing security headers remain in place, with additional Google origins allowed only in a build configured for GA4. [Cloudflare Pages routing and caching](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/)

## Modified files

| Area | Files |
| --- | --- |
| HTML templates | `index.html`, `reserve/index.html`, `404.html` |
| Build and SEO tooling | `package.json`, `vite.config.ts`, `scripts/seo-config.mjs`, `scripts/render-seo.mjs`, `scripts/generate-sitemap.mjs`, `scripts/audit-seo.mjs` |
| Routing and shared data | `src/main.tsx`, `src/routes.ts`, `src/entry-static.tsx`, `src/config.ts`, `photos.json` |
| Components | `src/components/Home.tsx`, `Chapters.tsx`, `Cursor.tsx`, `ExploreIgatpuri.tsx`, `Footer.tsx`, `Gallery.tsx`, `HeroCopy.tsx`, `NotFound.tsx`, `Page.tsx`, `Portal.tsx`, `Preloader.tsx`, `Ready.tsx`, `Reserve.tsx`, `RoomCarousel.tsx`, `VillaShowcase.tsx` |
| Styles | `src/styles/global.css` and the CSS modules for ExploreIgatpuri, HeroCopy, Nav, NotFound, Portal, and Preloader |
| Static deployment files | `public/_headers`, `public/_redirects` |
| Photo assets | `public/photos/photo-*-*.webp` (39 derivatives), `hero-villa-720.webp`, `hero-villa-1093.webp`, `booking-villa-960.webp`, `booking-villa-1671.webp`, `villa-social.jpg` |

## Actual measured performance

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

### Functional validation

- TypeScript, Vite production output, lint and whitespace checks passed. The build audit checked three routes and 20 internal links, including fragment targets. It also checked heading order, alt text, local asset references, metadata, robots directives, redirects, and sitemap membership.
- A local fixture exercised the production-origin and optional Google-tag branches. The generated sitemap contained exactly the homepage and reservation URLs.
- Desktop and mobile headless Chrome checks covered responsive hero sources, homepage HTML with JavaScript disabled, a direct gallery fragment, opening and closing the lightbox, selecting arrival and departure dates, changing guest count, and constructing the WhatsApp message. The enquiry link was inspected without sending a message. A local server exercised the branded 404 and reservation aliases. The Cloudflare edge response itself remains untested.
- Reservation interaction timing was sampled using Chrome Event Timing for scripted date and guest controls. The sampled maximum was 16 ms. This small lab sample does not supply field INP.

## Remaining issues and targets

- Production SEO defaults to `https://igatpuristay.com`. Confirm the domain and HTTPS on the hosting project before deploying.
- The Lighthouse SEO 100 and Performance, Accessibility and Best Practices 95+ goals remain unmeasured. The Lighthouse package was unavailable in this environment. Field LCP, CLS, and INP require traffic on the deployed origin. The report makes no estimated score or ranking claims.
- Median lab LCP met the 2.5 s target. The three current samples were 4.27 s, 0.84 s, and 0.84 s, so the slowest run exceeded the target. Production CDN latency, browser mix, and the external font can change results. Verify the final URL with PageSpeed Insights after deployment.
- Special Google vacation-rental results have separate eligibility and property-data requirements. Confirm the exact property address and map pin, maximum occupancy, and the owner’s Hotel Center eligibility before adding that markup. The booking flow currently asks the host to confirm rates and availability. [Google vacation rental structured data](https://developers.google.com/search/docs/appearance/structured-data/vacation-rental)

## Google indexing configuration

| Build setting | Purpose |
| --- | --- |
| `SEO_SITE_URL` | Optional production URL override. The production build defaults to `https://igatpuristay.com` for canonical URLs, social image URLs, JSON-LD identifiers and the sitemap. |
| `SEO_GOOGLE_VERIFICATION` | Optional Search Console HTML-tag token. A DNS-verified Domain property does not need this setting. |
| `SEO_GA_MEASUREMENT_ID` | Optional GA4 web-stream ID. Configure only after the owner has decided how analytics and any applicable consent requirements will be handled. The integration is disabled when this variable is unset. |

Store these in Cloudflare’s production build environment or a local ignored `.env.production.local`. The SEO scripts read the values through Vite. No Google identifiers are committed. [Search Console verification](https://support.google.com/webmasters/answer/9008080) · [Google tag CSP guidance](https://developers.google.com/tag-platform/security/guides/csp)

## Manual deployment steps

1. Attach the purchased hostname in the existing Cloudflare Pages project and confirm HTTPS. Choose one hostname for indexing. If an alternate hostname or the production `pages.dev` URL remains public, redirect it to the chosen HTTPS host while preserving paths and query strings. [Cloudflare Pages serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)
2. With Node.js 24 and the existing lockfile, run `npm ci` and `npm run build:production`. Use `dist` as the Pages output directory. For Cloudflare projects with a shared build command across production and previews, set `SEO_SITE_URL` to `https://igatpuristay.com` in the production environment. The shared `npm run build` command creates a noindex preview when the variable is absent.
3. After approval, upload the contents of `dist` with the existing Pages deployment method. Check that `/` and `/reserve/` return 200, `/reserve` redirects to `/reserve/`, and a missing path returns 404. Check `/robots.txt`, `/sitemap.xml`, and the production canonical tags. Use `npm run seo:sitemap` to regenerate the production robots file and sitemap, and `npm run seo:audit -- --production` for a standalone production validation.
4. Verify the property in Google Search Console, submit `sitemap.xml` and inspect both public URLs. Request indexing for them once the live checks pass. If GA4 is enabled, use Realtime or DebugView to verify the page-view event. [Google crawl and indexing instructions](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

The changes remain local. No repository push, DNS change, or deployment was made.
