/**
 * sitemap.xml — the page list submitted to Google Search Console.
 *
 * Hand-rolled because @astrojs/sitemap can't see server-rendered dynamic routes
 * (/garden/[slug]). New garden notes appear automatically; a new top-level page
 * has to be added to `pages` below.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

const pages = ['/', '/about', '/codex', '/garden', '/now', '/map'];

export const GET: APIRoute = async ({ site }) => {
  // Unwritten notes (frontmatter only, see garden/[slug].astro) are left out.
  const notes = (await getCollection('greenhouse'))
    .filter((e) => (e.body ?? '').replace(/<!--[\s\S]*?-->/g, '').trim().length > 0)
    .map((e) => `/garden/${e.id}`);

  const urls = [...pages, ...notes]
    .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
