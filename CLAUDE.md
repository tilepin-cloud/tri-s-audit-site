# CLAUDE.md — tri-s-audit-site

Public website of TRI-S-AUDIT. Read `AGENTS.md` first: it holds the rules (no client names, no `[TBD]` in published
texts, human author on every post, three languages by `translationKey`, nothing interactive).

## Map

| Where | What |
|---|---|
| `src/config/site.ts` | firm facts, languages, rubrics, document categories, AI crawler list |
| `src/content.config.ts` | Zod schemas of the collections (posts, services, team, pages, documents, issues) |
| `src/content/` | the content, one folder per language inside each collection; `documents.yaml`, `issues.yaml` |
| `src/i18n/ui.ts` | interface strings; `src/i18n/utils.ts` paths, dates, language switch |
| `src/layouts/Base.astro` | head: canonical, hreflang, OG, feeds, JSON-LD; header and footer |
| `src/lib/schema.ts` | schema.org builders (Organization, Person, BlogPosting, Service, FAQPage, Breadcrumbs) |
| `src/lib/content.ts` | collection queries, visibility (drafts and future dates hidden in production) |
| `src/pages/` | routes under `[lang]/`; `robots.txt.ts`, `llms.txt.ts`, `llms-full.txt.ts`, `og/[...path].png.ts` |
| `src/styles/global.css` | design v3 tokens and styles; Piazzolla and Onest via `@fontsource-variable`; no framework |
| `src/styles/magazine.css` | the magazine layout of the article page and the lists of articles |
| `scripts/` | `check-content.mjs` gate, `new-post.mjs` scaffold, `indexnow.mjs`, `panel.mjs` the control panel; shared readers in `lib/content-files.mjs` |
| `public/_headers`, `public/_redirects` | security headers and 301 map for Cloudflare |
| `design-v3/` | the static page of design v3 (reference for the inner pages; superseded on the home page on 29.11.2026, not built); `CREDITS.md` at the root lists photo and font credits |
| `prototype/` | the HTML prototype of three screens in the v1 design (superseded, not built) |

## Commands

```
npm run dev              # http://localhost:4321
npm run check:content    # content gate
npm run build            # SITE_URL=https://tri-s-audit.uz for production; NOINDEX=1 for the preview host
npm run preview
node scripts/new-post.mjs <slug> --rubric ifrs --author tilepin --issue 2
npm run panel            # the control panel: text summary; add -- --live, -- --json or -- --html
```

## Control panel

This repository is the site's management system; the texts are written elsewhere and arrive here finished. The owner
runs the site by talking to the agent, and `scripts/panel.mjs` is the agent's instrument: it lists every material
(posts by `translationKey`; services, pages and team cards by file name) with its state in ru, en and uz —
published, draft, scheduled for a date, not reviewed, translation missing — together with the content gate's
verdict, documents, issues, the firm facts still marked `[TBC]` in `site.ts`, and the git state. With `--live` it
also asks the network who serves the domain and whether the production host answers, is open to search engines and
shows as many posts as the repository publishes.

- "Сводка" / "обнови сводку": run `npm run panel -- --live`, report the "Требует внимания" list in plain Russian.
- To show the page: `npm run panel -- --html --live` writes `.panel/index.html`; serve `.panel/` locally and open it.
  `.panel/` is ignored by git; `.panel/config.json` holds `{"liveUrl": "https://…"}`, the production host, which
  is not written anywhere in the repository.
- Publish, schedule, unpublish: change `draft` or `date` in the front matter on a branch, run the gate and the
  build, open a pull request; `main` is production. Run the panel before and after, and say what changed.
- The panel only reads. It never edits content and is not part of the built site.

## Conventions

- Home page, redesign of 29.11.2026 (owner's decision; it replaces design v3 on the home page, `design-v3/` is kept
  as the reference of the earlier look and is not deleted). Reasons, in the owner's words: more air, an ultra-modern
  and bright look as far as the audit profession allows, no photograph in the hero, nothing that reads as generated.
  What was chosen: a navy `#0F2A44` first screen that fits one screen, with the plain line of the firm
  («Аудит, налоги и консалтинг») as a very large white Piazzolla title, one short line, one action and the four main
  directions; the owl stays only in the header logo. "More air" means lower density, not bigger paddings: fewer words
  and elements per screen, the main thing larger. Services on the home page are a list of titles on the `#EEF5FB`
  band, not cards; the leadership block shows only the head of the firm (`lead: true`) with a portrait and the
  intro of her biography — the paragraphs of the entry that stand before its first `## ` heading, three at most; the
  full biography with sections lives on the member page, which opens with a large portrait; under it a grid of black-and-white portraits of the team switches itself on once three or more members
  who are not the head have entries (nine are planned; a member without a photo gets initials); the contact panel
  is navy.
- Orange `#F87831` is a full accent since 29.11.2026, but dosed: thin strokes (the auditor's tick of
  `src/components/Tick.astro`, the short line of an eyebrow, hover underlines, focus rings) and one solid use, the
  action button `.btn-accent` (navy text on orange, 5.38:1). No orange fields, bands, large shapes or orange text.
  Measured rule: saturated pixels stay at or under 3% of any 1440×900 screen of the home page (a first attempt at
  9–79% was rejected by the owner as garish; a survey of 74 sites gave a median of about 3%). The auditor's tick is
  the firm's own graphic device; do not replace it with icons or emoji and do not fill it.
- Text contrast is at least 4.5:1. Sky `#3080C0` fails as a text colour on white and on navy and as a ground under
  white text (4.22:1): it is for fields and strokes without text. Labels and eyebrows use `--c-sky-dark`.
- The inner pages keep design v3: white tall header with the owl mark and the wordmark; navy panels with
  thin-bordered cards; numbered steps; posts as bordered cards; near-black `#0B1420` footer. Sections breathe at
  128–136 px. Colours and fonts only from the tokens in `global.css`; a new token needs the owner's word. Fonts were
  changed by the owner on 27.11.2026 to the pairing of a printed magazine on every page: Piazzolla (serif) for the big
  titles and the reading text, Onest (sans) for the interface — menu, buttons, labels, small headings, tables. The
  wordmark is Piazzolla too. All from Fontsource. One light scheme.
  At 1180 px and below the header puts the logo and languages on the first row and the menu on a scrolling second
  row. `prototype/` shows the rejected v1 look; `design-v3/` is kept as the visual reference, not built.
- The firm's site must not borrow the devices of the partner's personal site (owner, 29.11.2026): no white-and-cherry
  scheme, no black rulers, no double "total" rule, no typographic cover with a name.
- Articles are set as a magazine (owner, 27.11.2026): the article page and the lists under `/blog/` use
  `magazine.css` — a drop cap, a title of two or three lines with a clear gap to the lead, generous spacing on a
  desktop, hairlines and 6 px top bars instead of cards, the key points in a tinted box beside the text, a double rule before
  the author. Colours stay the firm's tokens (ink rules, sky accents, the band tint); orange only in thin strokes, hover and focus.
  The opening `## Главное` list of a post is cut out of the rendered HTML by `splitTakeaways` in `src/lib/content.ts`
  and shown in that box. Every page other than the home page and the articles keeps the layout of design v3.
- A section without content is not built and not linked anywhere (menu, footer, llms.txt, sitemap); it appears by itself
  with its first material (owner, 29.11.2026). Use `hasDocuments`, `rubricsWithPosts` and `rubricPaths` from
  `src/lib/content.ts` (a rubric counts per language), and `getIssues()` for the issues.
- Cloudflare Web Analytics is allowed (owner, 29.11.2026): Cloudflare inserts its script itself, the CSP in
  `public/_headers` lets it through; the site no longer promises
  that it stores nothing in the visitor's browser.
- Every page sets `alternates` so hreflang is reciprocal and never points at a missing translation.
- URLs: `/<lang>/section/slug/` with trailing slash; rubric and service keys are language-independent.
- Uzbek is Latin script (`uz-Latn`); use the proper apostrophes oʻ, gʻ, ʼ.
- Do not add dependencies for things CSS or a few lines of script can do.
- Commit messages: `content: <what>` for texts, `site: <what>` for code; mention the language(s) touched.
