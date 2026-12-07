import type { APIRoute } from 'astro';
import { site, preview } from '../site.config';

export const GET: APIRoute = () =>
  new Response(preview.enabled ? `User-agent: *\nDisallow: /\n` : `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
