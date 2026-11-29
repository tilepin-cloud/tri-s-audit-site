import type { APIRoute } from 'astro';
import type { Lang, Rubric } from '@/config/site';
import { buildFeed } from '@/lib/feed';
import { rubricPaths } from '@/lib/content';

export async function getStaticPaths() { return rubricPaths(); }
export const GET: APIRoute = ({ params, site }) => buildFeed(site!, params.lang as Lang, params.rubric as Rubric);
