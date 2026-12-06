import type { APIRoute } from 'astro';
import { preview, sitePath } from '../utilities/deployment.mjs';

export const GET: APIRoute = ({ site }) => new Response(
  preview
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nDisallow:\nSitemap: ${new URL(sitePath('/sitemap-index.xml'), site)}\n`,
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
