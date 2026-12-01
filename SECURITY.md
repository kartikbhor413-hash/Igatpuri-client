# Igatpuri Stay frontend security audit

Reviewed on 1 December 2026. Scope covered the tracked source and configuration, reachable Git history, npm lockfile, generated static assets, and public HTTPS responses from [igatpuristay.com](https://igatpuristay.com).

## Findings and severity

| Severity | Finding | Disposition |
| --- | --- | --- |
| Low | The live CSP allows all inline CSS through `'unsafe-inline'`. This weakens protection against CSS injection if a future HTML injection flaw is introduced. | Moved static inline styles into CSS and disabled style attributes in CSP. Existing animation and gallery code uses DOM style properties. |
| Low | The live CSP permits scripts only from the site itself. It would block the external Cloudflare Web Analytics beacon if Cloudflare injected it. | Allowed the documented beacon URL and its versioned path. The automatically injected beacon sends data to the same-origin RUM endpoint. |
| Low | The ignore rules omitted base and mode-specific environment files, Wrangler variables, registry credentials, and key material. An accidental commit could disclose credentials. | Expanded ignore rules and added read-only automated checks for tracked ignored files and common secret signatures. |
| Informational | First-party HTML asset tags lacked Subresource Integrity. | Added SHA-384 integrity to built script tags, module preloads, and local stylesheet links. The build audit verifies the digests against the emitted files. |
| Informational | An unknown URL returned HTTP 200 from the live site. This is a routing and indexing issue. | The static build includes the branded, noindex 404 page. Correct the existing Worker configuration during the approved release. |

No exploitable DOM XSS, exposed private credential, or known npm advisory was found in the reviewed scope. Source review found no application-owned raw HTML sinks or dynamic code execution. The browser path selects among fixed routes. URL query parameters do not populate booking fields, and the fragment goes through `getElementById`. Booking dates and guest counts come from calendar and stepper controls and render as React text. External links use fixed HTTPS destinations or the explicit telephone and email schemes. External links currently open in the same tab. The build audit requires `noopener noreferrer` if a future link opens a new tab.

## Files modified and measures

| File | Change |
| --- | --- |
| `public/_headers` | Default-deny CSP with explicit sources for scripts, CSS, fonts, images, and connections. Blocks inline script handlers, inline style attributes, workers, frames, plug-ins, and form submission. Maintains HSTS, nosniff, anti-framing, and referrer protection. Adds a display-capture restriction. |
| `src/components/Words.tsx`, `src/styles/global.css` | Moves the word animation wrapper's static display style to CSS. |
| `src/components/Chapters.tsx`, `src/components/Chapters.module.css` | Moves the gallery layout's column spans to CSS classes. |
| `src/config.ts` | Builds WhatsApp enquiry URLs from the fixed HTTPS endpoint and encodes the message with `URLSearchParams`. |
| `scripts/render-seo.mjs` | Generates integrity digests for shipped entry assets and keeps optional GA4 permissions conditional on the explicit build setting. |
| `scripts/audit-seo.mjs` | Checks header uniqueness, CSP restrictions, generated HTML, external link destinations, WhatsApp query structure, asset integrity, and the absence of published source maps. |
| `vite.config.ts` | Explicitly disables production source maps. |
| `.gitignore`, `.github/workflows/security.yml` | Excludes private configuration and adds scheduled, pull request, and main-branch checks using pinned actions and read-only permissions. |
| `SECURITY.md` | Records the audit, verification, and release instructions. |

React, React DOM, and GSAP are used by the interface. Vite, the React plugin, TypeScript, type packages, and Oxlint are used by the build or lint checks. No dependency or functional script was removed.

## Test results

| Check | Result |
| --- | --- |
| `npm audit --audit-level=moderate` | Passed. The npm registry reported zero vulnerabilities. |
| Credential review | No common credential signatures matched across eight reachable commits, application source, or built output. No previously committed environment or private-key filenames were found. Git ignore checks matched the tested private filenames and allowed the example files. |
| Lint and build | Lint, default preview build, and production builds with and without a fixture GA4 ID passed. The build audit checked three pages and 20 internal links, including sitemap, CSP, SRI, and source-map checks. |
| Desktop and mobile Chrome | Passed at 1440 px and 390 px with the production headers. Checked responsive hero image selection, layout width, navigation, the intro animation, gallery zoom and paging, the room carousel and viewer, and reservation dates and guest counts. The decoded WhatsApp URL contained the expected stay details. The destination was inspected without sending a message. |
| Browser CSP and analytics | The local branded HTTP 404 rendered. Chrome reported zero console errors, CSP violations, or network failures. A simulated SRI-protected beacon passed at both allowed Cloudflare script paths and successfully posted to a local same-origin RUM endpoint. |
| Live HTTPS baseline | The homepage and `/reserve/` returned HTTP 200 with the existing security headers. A missing path also returned HTTP 200. The fetched homepage and reservation HTML contained no Cloudflare beacon. |
| GitHub Actions | Workflow configured locally. Its hosted run remains pending. |

## Remaining risks

- Cloudflare's automatic injection supplies SRI for its managed beacon. Google Fonts CSS can vary by browser and optional GA4 JavaScript is updated by its provider. Both remain restricted to the needed CSP sources. Local SRI covers HTML-referenced first-party assets. Dynamically imported chunks rely on the same-origin CSP and the integrity of the deployment. [Cloudflare Web Analytics SRI](https://developers.cloudflare.com/web-analytics/faq/#how-can-i-enforce-subresource-integrity-sri-with-the-js-beacon)
- Credential signatures cover common recognizable formats. They can miss arbitrary passwords, encoded secrets, and content outside the available Git history. Public contact details and analytics measurement IDs are intended for browser use.
- WhatsApp receives the prefilled dates and guest count when the visitor opens the enquiry link. Hosting settings and real Cloudflare beacon delivery require verification on the deployed Worker.

## Deployment instructions

1. Use Node.js 24. Run `npm ci`, `npm run lint`, `npm audit --audit-level=moderate`, and `npm run build:production`. Use only `dist` as the static asset directory. Keep private values out of client build variables and public assets.
2. In the existing Worker configuration, use the static asset directory `./dist` and set `assets.not_found_handling = "404-page"`. The repository has no Wrangler configuration, so apply this to the existing configuration used by your deployment process. Keep the existing Worker name, routes, bindings, DNS, and custom-domain configuration. The default `assets.html_handling = "auto-trailing-slash"` is compatible with the reservation directory. [Cloudflare custom 404 routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)
3. Test a Worker preview before promoting the release. Cloudflare applies `dist/_headers` to static asset responses. If the existing Worker generates responses itself, inspect its headers and any Cloudflare response-header rules so the browser receives one effective policy. [Cloudflare Workers static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)
4. Once approved and deployed, check HTTPS on the homepage and `/reserve/`, the `/reserve` redirect, the branded HTTP 404, the six security headers, and the browser console. If automatic Web Analytics is enabled, verify the injected script's integrity attribute and a request to `/cdn-cgi/rum` when leaving the page. [Cloudflare Web Analytics collection](https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/)

## Final security checklist

- [x] Reviewed source, configuration, locked dependencies, and reachable history.
- [x] Tightened CSP without broad inline or eval exceptions.
- [x] Checked external links, generated WhatsApp URLs, asset integrity, and production source maps.
- [x] Added credential hygiene and automated repository checks.
- [x] Verified core desktop and mobile interactions with the production CSP enforced locally.
- [ ] Run the hosted security workflow and verify the Worker preview.
- [ ] Confirm production routing, headers, and Cloudflare Web Analytics following an approved release.

The hardening was performed locally. Production deployment and Cloudflare configuration changes are pending.
