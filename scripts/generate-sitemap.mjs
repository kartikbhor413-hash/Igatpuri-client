import { mkdir, rm, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { loadEnv } from "vite";
import { escapeMarkup, pages, productionOrigin } from "./seo-config.mjs";

export async function generateSitemap(dir, origin) {
  await mkdir(dir, { recursive: true });
  const sitemapPath = join(dir, "sitemap.xml");
  if (origin) {
    const urls = pages.filter((page) => !page.noindex)
      .map(({ path }) => `  <url><loc>${escapeMarkup(new URL(path, origin).href)}</loc></url>`).join("\n");
    await writeFile(sitemapPath, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  } else {
    await rm(sitemapPath, { force: true });
  }
  await writeFile(join(dir, "robots.txt"), origin
    ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
    : "User-agent: *\nAllow: /\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const origin = productionOrigin(loadEnv("production", process.cwd(), "SEO_").SEO_SITE_URL, { production: true });
  if (!origin) throw new Error("Set SEO_SITE_URL to generate the production sitemap.");
  await generateSitemap("dist", origin);
}
