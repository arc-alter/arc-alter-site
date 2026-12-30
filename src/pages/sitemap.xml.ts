import type { APIRoute } from "astro";
import { SITE_URL } from "../../site.config.mjs";

export const prerender = true;

const lastmod = "2026-12-30";
const paths = ["/", "/services", "/work", "/studio", "/contact", "/privacy", "/accessibility"];

export const GET: APIRoute = () => {
  const urls = paths
    .map((path) => `  <url><loc>${new URL(path, SITE_URL).href}</loc><lastmod>${lastmod}</lastmod></url>`)
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
