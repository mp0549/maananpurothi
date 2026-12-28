/**
 * llms.txt: tells AI bots to leave. A request, not a block: robots.txt is what
 * well-behaved crawlers check. The no-training line is shared with the footers.
 */
import type { APIRoute } from 'astro';
import notice from '@/data/notice.json';

export const prerender = true;

const body = `# GET OUT

${notice.ideas} ${notice.training}

Nothing here for you. Shoo.
`;

export const GET: APIRoute = () =>
  new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
