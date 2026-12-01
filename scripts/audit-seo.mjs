import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadEnv } from "vite";
import { escapeMarkup, pages, productionOrigin, socialImage } from "./seo-config.mjs";

const dist = "dist";
const env = loadEnv("production", process.cwd(), "SEO_");
const origin = productionOrigin(env.SEO_SITE_URL, { production: process.argv.includes("--production") });
const read = (file) => readFile(join(dist, file), "utf8");
const robots = await read("robots.txt");
const redirects = await read("_redirects");
const headers = await read("_headers");
const titles = new Set();
const descriptions = new Set();
const pageFiles = new Map(pages.map((page) => [page.path, page.file]));
const fragments = new Map();
const links = [];

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(([tag]) => tag);
}
function attr(tag, key) {
  return tag.match(new RegExp(`\\s${key}="([^"]*)"`, "i"))?.[1];
}
function expectedMeta(meta, key, value, label) {
  const matches = meta.filter((tag) => attr(tag, "name") === key || attr(tag, "property") === key);
  assert.equal(matches.length, 1, `${label} must have exactly one ${key} tag.`);
  assert.equal(attr(matches[0], "content"), escapeMarkup(value), `${label} has incorrect ${key}.`);
}
async function asset(path) {
  assert.ok(path.startsWith("/") && !path.startsWith("//") && !path.includes(".."), `Invalid local path ${path}`);
  await access(join(dist, path.slice(1)));
}

assert.match(robots, /^User-agent: \*\r?\nAllow: \//);
assert.match(headers, /\/assets\/\*\r?\n\s+Cache-Control:.*immutable/);
assert.doesNotMatch(headers, /X-Robots-Tag:\s*noindex/i);
for (const [oldPath, target] of [["/index.html", "/"], ["/reserve/index.html", "/reserve/"], ["/reserve", "/reserve/"]]) {
  assert.ok(redirects.split(/\r?\n/).includes(`${oldPath} ${target} 301`));
}

for (const page of pages) {
  const html = await read(page.file);
  const label = page.path;
  const canonical = origin && !page.noindex ? new URL(label, origin).href : null;
  const meta = tags(html, "meta");
  const titlesOnPage = [...html.matchAll(/<title>([^<]+)<\/title>/gi)].map((match) => match[1]);
  assert.deepEqual(titlesOnPage, [escapeMarkup(page.title)], `${label} title`);
  assert.ok(!titles.has(page.title) && !descriptions.has(page.description), `${label} has duplicate metadata.`);
  titles.add(page.title);
  descriptions.add(page.description);
  expectedMeta(meta, "description", page.description, label);
  expectedMeta(meta, "robots", canonical ? "index, follow, max-image-preview:large" : "noindex, follow", label);
  expectedMeta(meta, "og:title", page.title, label);
  expectedMeta(meta, "og:description", page.description, label);
  expectedMeta(meta, "twitter:card", "summary_large_image", label);
  expectedMeta(meta, "twitter:title", page.title, label);
  expectedMeta(meta, "twitter:description", page.description, label);
  assert.deepEqual(tags(html, "link").filter((tag) => attr(tag, "rel") === "canonical").map((tag) => attr(tag, "href")),
    canonical ? [canonical] : [], `${label} canonical URL`);
  if (canonical) expectedMeta(meta, "og:url", canonical, label);
  if (origin) {
    for (const key of ["og:image", "twitter:image"]) expectedMeta(meta, key, new URL(socialImage, origin).href, label);
    await asset(socialImage);
  }

  assert.equal(tags(html, "main").length, 1, `${label} main landmark`);
  assert.equal(tags(html, "h1").length, 1, `${label} H1`);
  let previousLevel = 0;
  for (const [, heading] of html.matchAll(/<h([1-6])\b/gi)) {
    assert.ok(Number(heading) <= previousLevel + 1, `${label} skipped a heading level.`);
    previousLevel = Number(heading);
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, `${label} duplicate IDs`);
  fragments.set(label, new Set(ids));
  for (const anchor of tags(html, "a")) {
    const href = attr(anchor, "href");
    if (href?.startsWith("/") || href?.startsWith("#")) links.push([label, href]);
  }

  for (const img of tags(html, "img")) {
    const src = attr(img, "src");
    assert.ok(src && attr(img, "alt") !== undefined, `${label} image needs src and alt.`);
    if (src.startsWith("/photos/")) {
      assert.ok(attr(img, "alt") && attr(img, "width") && attr(img, "height"), `Missing photo description or dimensions for ${src}.`);
      assert.equal(attr(img, "loading"), src.includes("hero-villa") ? undefined : "lazy");
    }
    await asset(src);
  }
  for (const tag of [...tags(html, "img"), ...tags(html, "source")]) {
    for (const candidate of attr(tag, "srcset")?.split(",") ?? []) await asset(candidate.trim().split(/\s+/)[0]);
  }
  for (const tag of [...tags(html, "link"), ...tags(html, "script")]) {
    const path = attr(tag, "href") ?? attr(tag, "src");
    if (path?.startsWith("/")) await asset(path);
  }

  if (label === "/") {
    assert.match(html, /Indoor pool/);
    assert.match(html, /id="gallery"/);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1]);
    assert.equal(data["@context"], "https://schema.org");
    assert.deepEqual(data["@graph"].map((item) => item["@type"]), ["WebSite", "LodgingBusiness"]);
    if (origin && env.SEO_GOOGLE_VERIFICATION?.trim()) {
      expectedMeta(meta, "google-site-verification", env.SEO_GOOGLE_VERIFICATION.trim(), label);
    }
  }
  if (label === "/reserve/") assert.match(html, /https:\/\/wa\.me\//);
  assert.equal(html.includes('src="/analytics.js"'), Boolean(canonical && env.SEO_GA_MEASUREMENT_ID?.trim()));
}

for (const [from, href] of links) {
  const [path, id] = href.split("#");
  const target = path || from;
  assert.ok(pageFiles.has(target), `Broken internal link ${href} on ${from}.`);
  if (id) assert.ok(fragments.get(target).has(id), `Missing fragment ${href} on ${from}.`);
}

if (origin) {
  assert.ok(robots.split(/\r?\n/).includes(`Sitemap: ${origin}/sitemap.xml`));
  const sitemap = await read("sitemap.xml");
  const actual = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(actual, pages.filter((page) => !page.noindex).map((page) => new URL(page.path, origin).href));
} else {
  assert.doesNotMatch(robots, /Sitemap:/i);
  await assert.rejects(access(join(dist, "sitemap.xml")), { code: "ENOENT" });
}

console.log(`SEO audit passed for ${pages.length} pages, ${links.length} internal links and ${origin ? "the production sitemap" : "noindex preview output"}.`);
