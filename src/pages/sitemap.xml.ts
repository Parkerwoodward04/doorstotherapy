import type { APIRoute } from 'astro';
import { getGuides, guideUrl, guidesInSection } from '../lib/guides';
import { site, sectionIds } from '../site.config';

// Only live pages go in the sitemap: drafts and pages waiting for review are left out.
const staticPages = ['/', '/guides/', '/newsletter/', '/about/', '/editorial-policy/', '/medical-review/', '/disclosure/', '/medical-disclaimer/', '/privacy/', '/find-care/', '/find-care/phoenix/', '/find-care/phoenix/tms/', '/find-care/phoenix/ketamine/', '/find-care/how-it-works/'];

export const GET: APIRoute = async () => {
  const guides = await getGuides({ includeDrafts: false });
  const urls: { loc: string; lastmod?: string }[] = [
    ...staticPages.map((p) => ({ loc: p })),
    ...sectionIds.filter((id) => guidesInSection(guides, id).length).map((id) => ({ loc: `/${id}/` })),
    ...guides.map((g) => ({ loc: guideUrl(g), lastmod: g.data.updated.toISOString().slice(0, 10) })),
  ];
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${new URL(u.loc, site.url).href}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n') +
    `\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
