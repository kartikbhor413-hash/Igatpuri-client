import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { build, loadEnv } from "vite";
import { escapeMarkup, pages, productionOrigin, socialAlt, socialImage } from "./seo-config.mjs";
import { generateSitemap } from "./generate-sitemap.mjs";

const env = loadEnv("production", process.cwd(), "SEO_");
const origin = process.argv.includes("--preview")
  ? null
  : productionOrigin(env.SEO_SITE_URL, { production: process.argv.includes("--production") });
if (!origin && process.argv.includes("--production")) {
  throw new Error("Set SEO_SITE_URL to the verified production origin before building for deployment.");
}
const verification = env.SEO_GOOGLE_VERIFICATION?.trim();
const analytics = env.SEO_GA_MEASUREMENT_ID?.trim();
if (verification && !/^[\w-]+$/.test(verification)) throw new Error("Invalid Google verification token.");
if (analytics && !/^G-[A-Z0-9]+$/.test(analytics)) throw new Error("Invalid GA4 measurement ID.");
const dist = resolve("dist");
await build();
const temp = await mkdtemp(resolve("node_modules/.villa-static-"));
const absolute = (path) => origin ? new URL(path, origin).href : path;
const meta = (name, value, attribute = "name") =>
  `<meta ${attribute}="${name}" content="${escapeMarkup(value)}">`;
const jsonLd = (value) => `<script type="application/ld+json">${JSON.stringify(value).replaceAll("<", "\\u003c")}</script>`;
const integrity = new Map();

async function addAssetIntegrity(html) {
  const tags = /<(?:script\b[^>]*\bsrc|link\b(?=[^>]*\brel="(?:modulepreload|stylesheet)")[^>]*\bhref)="(\/(?:assets\/[\w./-]+|analytics\.js))"[^>]*>/g;
  for (const [, path] of html.matchAll(tags)) {
    if (!integrity.has(path)) {
      const bytes = await readFile(join(dist, path.slice(1)));
      integrity.set(path, `sha384-${createHash("sha384").update(bytes).digest("base64")}`);
    }
  }
  return html.replace(tags, (tag, path) => `${tag.slice(0, -1)} integrity="${integrity.get(path)}">`);
}

function metadata(page, property) {
  const canonical = origin && !page.noindex ? absolute(page.path) : null;
  const tags = [
    `<title>${escapeMarkup(page.title)}</title>`,
    meta("description", page.description),
    meta("robots", canonical ? "index, follow, max-image-preview:large" : "noindex, follow"),
    meta("og:type", "website", "property"),
    meta("og:site_name", property.name, "property"),
    meta("og:locale", "en_IN", "property"),
    meta("og:title", page.title, "property"),
    meta("og:description", page.description, "property"),
    meta("twitter:card", "summary_large_image"),
    meta("twitter:title", page.title),
    meta("twitter:description", page.description),
  ];
  if (origin) {
    tags.push(
      meta("og:image", absolute(socialImage), "property"),
      meta("og:image:width", "1200", "property"),
      meta("og:image:height", "630", "property"),
      meta("og:image:alt", socialAlt, "property"),
      meta("twitter:image", absolute(socialImage)),
      meta("twitter:image:alt", socialAlt),
    );
  }
  if (canonical) {
    tags.push(`<link rel="canonical" href="${escapeMarkup(canonical)}">`, meta("og:url", canonical, "property"));
  }
  if (page.path === "/") {
    const website = { "@type": "WebSite", name: property.name, ...(origin && {
      "@id": absolute("/#website"), url: absolute("/"),
    }) };
    const villa = {
      "@type": "LodgingBusiness",
      ...(origin && {
        "@id": absolute("/#villa"), url: absolute("/"), image: absolute(socialImage), logo: absolute(property.logo),
      }),
      name: property.name,
      ...(origin && { mainEntityOfPage: absolute("/") }),
      description: "Five-bedroom villa with an indoor pool and garden in Igatpuri.",
      telephone: property.telephone,
      email: property.email,
      hasMap: property.map,
      sameAs: [property.instagram],
      address: {
        "@type": "PostalAddress", addressLocality: "Igatpuri", addressRegion: "Maharashtra", addressCountry: "IN",
      },
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "Indoor pool", value: true },
        { "@type": "LocationFeatureSpecification", name: "Garden", value: true },
      ],
    };
    tags.push(jsonLd({ "@context": "https://schema.org", "@graph": [website, villa] }));
    if (canonical && verification) tags.push(meta("google-site-verification", verification));
  }
  if (canonical && analytics) tags.push('<script type="module" src="/analytics.js"></script>');
  return tags.join("\n    ");
}

try {
  // Build the same route components for Node. Their server bundle stays outside the public output.
  const entry = resolve("src/entry-static.tsx");
  await build({
    logLevel: "warn",
    ssr: { noExternal: ["gsap"] },
    build: {
      ssr: entry,
      outDir: temp,
      copyPublicDir: false,
      manifest: false,
      rolldownOptions: { input: entry },
    },
  });
  const { render, property } = await import(pathToFileURL(join(temp, "entry-static.js")).href);
  const manifest = JSON.parse(await readFile(join(dist, ".vite/manifest.json"), "utf8"));
  const buildDate = new Date().toISOString().slice(0, 10);

  if (origin && analytics) {
    await writeFile(join(dist, "analytics.js"), [
      "window.dataLayer = window.dataLayer || [];",
      "function gtag() { window.dataLayer.push(arguments); }",
      'gtag("js", new Date());',
      `gtag("config", "${analytics}");`,
      'const script = document.createElement("script");',
      `script.src = "https://www.googletagmanager.com/gtag/js?id=${analytics}";`,
      "script.async = true;",
      "document.head.append(script);",
    ].join("\n"));
  }

  for (const page of pages) {
    const file = join(dist, page.file);
    const html = await readFile(file, "utf8");
    const route = manifest[`src/components/${page.component}.tsx`];
    if (!route) throw new Error(`Missing client chunk for ${page.path}`);
    const css = new Set();
    const visited = new Set();
    function collect(chunk) {
      if (visited.has(chunk.file)) return;
      visited.add(chunk.file);
      for (const source of chunk.imports ?? []) collect(manifest[source]);
      for (const file of chunk.css ?? []) css.add(file);
    }
    collect(route);
    const head = [
      metadata(page, property),
      ...[...css].filter((file) => !html.includes(`href="/${file}"`))
        .map((file) => `<link rel="stylesheet" href="/${file}">`),
      `<link rel="modulepreload" href="/${route.file}">`,
    ].join("\n    ");
    const markup = await render(page.path, buildDate);
    await writeFile(file, await addAssetIntegrity(html
      .replace(/<!-- seo-head -->\s*<title data-dev-title>[^<]*<\/title>/, () => head)
      .replace('<div id="root"></div>', () => `<div id="root" data-build-date="${buildDate}">${markup}</div>`)));
  }

  await generateSitemap(dist, origin);
  if (origin && analytics) {
    const headerPath = join(dist, "_headers");
    const headers = await readFile(headerPath, "utf8");
    await writeFile(headerPath, headers
      .replace("script-src 'self' ", "script-src 'self' https://www.googletagmanager.com/gtag/ ")
      .replace("img-src 'self';", "img-src 'self' https://*.google-analytics.com https://*.googletagmanager.com;")
      .replace("connect-src 'self';", "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com;"));
  }
  await rm(join(dist, ".vite/manifest.json"));
  console.log(origin ? "Rendered production SEO assets." : "Rendered noindex preview. Use npm run build for production.");
} finally {
  await rm(temp, { recursive: true, force: true });
}
