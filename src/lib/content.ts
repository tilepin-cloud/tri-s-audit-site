import { getCollection, type CollectionEntry } from 'astro:content';
import { LANGS, RUBRIC_KEYS, type Lang, type Rubric } from '@/config/site';
import { splitId, slugFromBase } from '@/i18n/utils';

export type Post = CollectionEntry<'posts'>;
export type Service = CollectionEntry<'services'>;
export type Member = CollectionEntry<'team'>;
export type Page = CollectionEntry<'pages'>;
export type Doc = CollectionEntry<'documents'>;
export type Issue = CollectionEntry<'issues'>;

const isProd = import.meta.env.PROD;
/** Drafts and future-dated posts are hidden in production builds, visible in dev. */
function visible<T extends { data: { draft?: boolean; date?: Date } }>(e: T): boolean {
  if (!isProd) return true;
  if (e.data.draft) return false;
  if (e.data.date && e.data.date.getTime() > Date.now()) return false;
  return true;
}

export const postLang = (p: Post): Lang => splitId(p.id).lang;
export const postSlug = (p: Post): string => p.data.slug ?? slugFromBase(splitId(p.id).base);
export const entryLang = (e: { id: string }): Lang => splitId(e.id).lang;
export const entryKey = (e: { id: string }): string => splitId(e.id).base;
export const serviceSlug = (s: Service): string => s.data.slug ?? entryKey(s);

export async function getPosts(lang?: Lang): Promise<Post[]> {
  const all = (await getCollection('posts')).filter(visible);
  const mine = lang ? all.filter((p) => postLang(p) === lang) : all;
  return mine.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** The same text in other languages, by translationKey. */
export async function postTranslations(post: Post): Promise<Partial<Record<Lang, Post>>> {
  const all = await getPosts();
  const out: Partial<Record<Lang, Post>> = {};
  for (const p of all) if (p.data.translationKey === post.data.translationKey) out[postLang(p)] = p;
  return out;
}

export async function getServices(lang: Lang): Promise<Service[]> {
  return (await getCollection('services')).filter(visible).filter((s) => entryLang(s) === lang).sort((a, b) => a.data.order - b.data.order);
}
export async function serviceTranslations(key: string): Promise<Partial<Record<Lang, Service>>> {
  const all = (await getCollection('services')).filter(visible);
  const out: Partial<Record<Lang, Service>> = {};
  for (const s of all) if (entryKey(s) === key) out[entryLang(s)] = s;
  return out;
}

export async function getTeam(lang: Lang): Promise<Member[]> {
  return (await getCollection('team')).filter(visible).filter((m) => entryLang(m) === lang).sort((a, b) => a.data.order - b.data.order);
}
export async function getMember(lang: Lang, key: string): Promise<Member | undefined> {
  return (await getTeam(lang)).find((m) => entryKey(m) === key);
}
export async function memberTranslations(key: string): Promise<Partial<Record<Lang, Member>>> {
  const all = (await getCollection('team')).filter(visible);
  const out: Partial<Record<Lang, Member>> = {};
  for (const m of all) if (entryKey(m) === key) out[entryLang(m)] = m;
  return out;
}

export async function getPage(lang: Lang, key: string): Promise<Page | undefined> {
  return (await getCollection('pages')).filter(visible).find((p) => entryLang(p) === lang && entryKey(p) === key);
}
export async function pageLangs(key: string): Promise<Lang[]> {
  const all = (await getCollection('pages')).filter(visible).filter((p) => entryKey(p) === key);
  return LANGS.filter((l) => all.some((p) => entryLang(p) === l));
}

export async function getDocuments(): Promise<Doc[]> {
  return (await getCollection('documents')).filter(visible).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
/** A section without content is not built and not linked; it appears by itself with its first entry (owner, 29.11.2026). */
export async function hasDocuments(): Promise<boolean> {
  return (await getDocuments()).length > 0;
}
/** Rubrics that have at least one published post in this language, in the order of RUBRIC_KEYS. */
export async function rubricsWithPosts(lang: Lang): Promise<Rubric[]> {
  const used = new Set((await getPosts(lang)).map((p) => p.data.rubric));
  return RUBRIC_KEYS.filter((r) => used.has(r));
}
/** Every (lang, rubric) pair that has a page: the static paths of the rubric page and its feed. */
export async function rubricPaths(): Promise<{ params: { lang: Lang; rubric: Rubric } }[]> {
  const out: { params: { lang: Lang; rubric: Rubric } }[] = [];
  for (const lang of LANGS) for (const rubric of await rubricsWithPosts(lang)) out.push({ params: { lang, rubric } });
  return out;
}
export async function getIssues(): Promise<Issue[]> {
  return (await getCollection('issues')).sort((a, b) => b.data.number - a.data.number);
}

/** "Светлана Алексеевна Голосова" → "С. Голосова"; a name that is already short ("И. Тилепин") is returned as is. */
export function shortName(name: string): string {
  const w = name.trim().split(/\s+/);
  if (w.length < 2 || /^\S\.$/.test(w[0])) return name.trim();
  return `${w[0][0]}. ${w[w.length - 1]}`;
}

/** Initials for the portrait placeholder: first letters of the first and the last word of the name. */
export function initials(name: string): string {
  const w = name.trim().split(/\s+/);
  return ((w[0]?.[0] ?? '') + (w.length > 1 ? w[w.length - 1][0] : '')).replace(/[.]/g, '');
}

/** Rendered HTML of a post that opens with a second-level heading and a plain list right after it (the key points):
 *  returns the heading, the list items and the rest of the body, so the page can set the points in a side box.
 *  Returns undefined when the post does not open that way, when the list is nested, or when the HTML still carries
 *  image placeholders (then the page renders the entry in the usual way). */
export function splitTakeaways(html?: string): { takeaways: { title: string; items: string[] }; body: string } | undefined {
  if (!html || html.includes('__ASTRO_IMAGE_')) return undefined;
  const m = html.match(/^\s*<h2[^>]*>([\s\S]*?)<\/h2>\s*<ul>([\s\S]*?)<\/ul>/);
  if (!m || /<[uo]l[\s>]/.test(m[2])) return undefined;
  const items = [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => x[1].replace(/^\s*<p>|<\/p>\s*$/g, '').trim()).filter(Boolean);
  if (!items.length) return undefined;
  return { takeaways: { title: m[1], items }, body: html.slice(m[0].length) };
}
