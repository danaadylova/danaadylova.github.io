# danaadylova.com: context for Claude sessions

Dana Adylova's personal site / digital garden. **Eleventy 3** (Nunjucks + Markdown) → **GitHub Pages** at https://danaadylova.com.
Everything is committed to `main`; a push to `main` deploys (`.github/workflows/deploy.yml`, ~1 min).

Related repo: **danaadylova/ravelry-gauge-matcher**, the *unraveled.makes* FastAPI app on **Railway** at
https://unraveled.danaadylova.com. It also hosts the **margin-notes (comments) API** for `/books` under `/site/*`.
See its `CLAUDE.md`.

## Layout

| Path | What |
|---|---|
| `src/` | Eleventy input. `_includes/base.njk` (layout, header nav, footer), `index.njk` (home with `ls` list), `blog.njk`, `projects/`, `posts/`, `now.md`, `resume.njk` |
| `src/css/garden.css`, `src/js/garden.js` | Site-wide styles (tokens, components, retro mode) and the typed-heading / typing-sound / retro-mode switches |
| `src/js/keyboard.js`, `src/js/typewriter.js` | The home page's 3D keyboard and, in retro mode, the typewriter (three.js r128 in `src/js/vendor/`) |
| `src/books.njk`, `src/css/books.css`, `src/js/books.js` | **/books** bookshelf page (see below) |
| `src/books-ids.njk` | `/books/ids.json`: `{goodreadsId: "Title — Author"}`, read by the notes API to validate book ids |
| `src/_data/books.js` | Global data `books`: committed library + Goodreads widget → shelves, covers, spine colors; also builds the compact JSON the page script reads |
| `data/books/library.json` | **The /books library, committed** (one book per line). Updated by every build from the Goodreads widget and committed by `deploy.yml`. `goodreads-archive-2026-10-27.json` beside it is the last RSS copy, kept as a record |
| `lib/books/` | Pipeline code: `widget.js` (fetch + parse Goodreads' shelf widget), `library.js` (merge the widget into library.json: first-seen dates, re-reads, DNF, removals), `goodreads.js` (year grouping, spine geometry; RSS parsing only for the offline fixtures), `covers.js` + `color.js` (download/resize covers, cover-derived spine colors with AA contrast), `reviews.js` (Markdown reviews), `config.js` (**settings: Goodreads user id, shelves, fold rows, notes API URL**) |
| `src/reviews/*.md` | Dana's own reviews (front matter `book_id`). Not output as pages (`reviews.json` → `permalink: false`) |
| `notes/notes.json` | Nightly backup of all approved margin notes (written by `notes-export.yml`); also rendered into the page as a fallback |
| `test/` | `node --test` suites (`npm test`, 34 tests). `fixtures/widget.js` mimics the widget's markup exactly; the RSS fixtures feed `serve:offline` |
| `docs/prd-books.md` | **The /books PRD**: design, decisions log, mockups (`docs/prd-books/*.jpg`), rejected directions, implementation status. Read it before changing /books |
| `scripts/books-report.mjs` | Summarizes a build's Goodreads data (used by CI) |

`base.njk` supports per-page front matter: `pageClass`, `extraCss`, `extraJs`, `extraFonts`.

**Look (Dec 2026, "velvet and tapestry"):** a dark velvet per section (home + resume forest, blog plum, projects rust, books inky blue, now sage), gold stars, torn parchment and knitted swatches, from Dana's Pinterest board "Website ui ideas".
- **No decorative italics**, anywhere (Dana's rule). Italics only for conventional uses such as book titles in prose, or where she wrote them in a post.
- `src/css/garden.css` holds the tokens and components, `src/css/velvet.css` (loaded after it, before a page's `extraCss`) the look: velvets, stars, paper, layout per page. Textures are in `src/img/theme/`. `base.njk` sets `html.ground-<name>` from the URL.
- **Tokens flip on paper:** on velvet `--ink` is cream and `--terra` gold; inside `.paper` (and the /books panel) they become dark ink and rust. Use tokens, never literal colors, and wrap long reading text in `.paper`. `--paper` is always the plain color behind the text (camera.js reads it).
- Titles and headings are **IM Fell Double Pica** (`--serif`), body **Alegreya Sans**, UI **Space Mono**. No `## ` prefixes. Stars never sit behind words (`.sky`, `.band`, side gutters).
- The site is dark by design, so there is no separate evening mode; `prefers-color-scheme` is ignored. The resume prints black on white, on one page (`@media print` in velvet.css).
- **Home hero: a living tapestry** (`src/js/tapestry.js`, WebGL2, no library). The `<img>` (`src/img/theme/tapestry-{1200,2400}.webp`) is the picture at rest; a canvas over it weaves `painting-*.webp` stitch by stitch (one small pass per stitch, one for the cloth) and moves it: leaves in the breeze, the brook, mist, fireflies, stars, the fox breathing, the owl blinking, light along the golden thread; the pointer stirs the leaves like a lamp. `tapestry-map{1,2}.webp` say what moves. About 24 fps, stops offscreen, in hidden tabs and in retro mode (where the typewriter takes its place). "tapestry: moving/still" in the home footer (`localStorage` `garden-tapestry`); still by default under reduced motion or data saver. The painting comes from `scripts/tapestry/paint.py`. Test hooks: `window.gardenTapestry.at(seconds, x, y)`, `.ready`, `.clock`.
- **Cozy sounds** (`src/js/cozy.js`): the main links play a soft pluck on hover; books play a soft glassy pang (sine, no noise; Dana disliked the earlier papery thump), and a two-note one when opened; "cozy sounds: on/off" in every footer (`localStorage` `garden-cozy`, on by default; browsers stay silent until the first click). Separate from typing sounds.
- **Projects page:** front matter `swatch` (a file in `src/img/theme/`, without extension) + `swatchAlt`; without one a plain knit tile shows.
- **/now** (`src/now.md`, Liquid): keep the "as of Month Year" line current; the currently-reading book is filled in live from `books.reading`.
- Resume skills (`.pill`) are terra outlines.
- **Home keyboard: not on the page since Dec 2026** (the tapestry replaced it; the script is kept). To bring it back, add `<div class="kb" data-kb aria-hidden="true"></div>` and its script to `index.njk` and restore the `--kb-*` tokens from git history. How it worked (`src/js/keyboard.js`, three.js r128 vendored at `src/js/vendor/`, home page only): a 3D olive + butter-yellow keyboard between the intro and the prompt. `garden.js` waits for `kb:ready` (max 2.5 s), sends a `garden:key` event per character of `~/dana $ ls -l`, then presses enter before the listing fades in. Keys also press on click (raycast hits meshes only; outlines are lines and would steal clicks) and on real typing. The yarn ball on escape reads `--terra`; the listing links use `--olive` (the case as it renders). Evening mode: the same colors muted, with a warm glow under the keys. The render loop only runs while a key moves; `window.gardenKeyboard.step/pressed/screenPos` are test hooks.
- **Retro mode** (Sep 30 2026): a visitor switch that makes the **whole site** dark (`html.retro` in garden.css: tokens, and a warm charcoal `#1d1b19` (cards `#262320`) with no dot grid, painted on html *and* body since a host that gives body a background would otherwise cover it; screen only, so the resume prints light). On the home page a warm lamp glow sits behind the typewriter (`.tw::before`): it breathes, and every 5–16 s typewriter.js adds `.flicker` and dims the 3D lamp and desk pool in step. Switches: "retro mode: off · typing sounds: off" in every footer. The logic lives in `garden.js` (remembered in `localStorage` `garden-retro`; `base.njk` applies it in `<head>` before paint; fires `garden:retro`). /books uses its evening palette under retro (`html.page-books.retro`, PRD decision #29). In retro the listing links' `--olive` is rust `#cf6f3c`. **Switching** (both ways) plays the lamp (`.lamp-veil` in garden.css): the light flickers out, the class flips in the dark, the new mode comes up from where the typewriter's lamp sits (an `@property --lamp-r` mask). Reduced motion gets a plain fade. On /books in retro the pointer-following shelf lamp is brighter and flickers (`shelf-flicker`, a different rhythm per year).
  - **Typewriter** (`src/js/typewriter.js`, home page, built only when retro is on): replaces the keyboard, types the prompt onto its paper (the keyboard stands down and the typewriter sends `kb:ready`), then the title and opening sentence(s) of a **random blog post** from `#tw-entries` (JSON in `index.njk`, word-wrapped at 26 columns, only characters it has keys for). Visitors can click keys, pull the return lever, or type; that stops the note. With typing sounds on it uses `window.gardenSound` for a clack, the margin bell and the return ratchet. `garden.js` `gardenRetype()` retypes the prompt when the switch flips. `window.gardenTypewriter.text/step/screenPos` are test hooks. The paper font is Courier Prime (`extraFonts` on the home page).
- **Home** (`src/index.njk`): intro, then an `ls -l` listing whose right column is live (post count, live projects, `books.total` + currently reading in the same mono type as "reading", `now_updated` from the "as of Month Year" line in `now.md`).
- **Blog** (`src/blog.njk`): grouped by year; each post shows an excerpt, its topics and reading time. **Give every new post `topics:` in its front matter**, a list (`topics: [books, tech]`; a single `topic:` still works; the first is the main one, used on the home page). In use: `books`, `knitting`, `photography`, `tech`. A row of topic pills filters the list (`src/js/blog.js`, one topic at a time, `?tag=books`, "all" by default; filters `topics` / `mainTopic` / `topicCounts` / `tagSlug` in `eleventy.config.js`); topic pills on post pages link to `/blog/?tag=…`. **Writing posts from the site** (`docs/prd-blog-tags.md` part B): signed in (the same session as /books: a cookie on the site API, so one sign-in covers both), /blog shows "signed in as dana · + new post · sign out", an edit link per post, a drafts box and "unpublished changes" badges (`src/js/blog-author.js`; nothing of it is in the static HTML). The editor is `/blog/edit/` (`src/blog-edit.njk`, `src/js/editor.js`, markdown-it vendored for the preview): `?post=<slug>`, `?draft=<id>`, or a new post. Drafts live in the API's Postgres (never in this public repo); **publish commits `src/posts/<slug>.md` to `main` through the API** (`app/site_posts.py`, `GITHUB_TOKEN` on Railway: fine-grained, this repo, Contents read/write), so commits titled `post: … (from the site)` are Dana's own edits and the deploy runs as usual. Edits keep the file name and other front matter; a post changed elsewhere since it was opened is refused (409), never overwritten. `siteApi` global data = `lib/books/config.js` `notesApi`.
- **Posts** (`src/_includes/post.njk`): meta line `date · N min read · topic`, older/newer links at the end.
- **Book covers in posts:** `{% favorite "<goodreads ids>" %}markdown{% endfavorite %}` (in `eleventy.config.js`) shows a fan of covers beside the entry; a first line that is only bold becomes the entry title. Posts using it need `templateEngineOverride: njk,md` (see `src/posts/get-to-know-me-in-books.md`). Covers for undated books (`books.undated`) are downloaded too, shown without a link since they aren't on /books.
- **Photo posts** (layout `src/_includes/photo-essay.njk`, styles `src/css/essay.css`; first one: `src/posts/dear-california.md`): after the "editorial journal" mockup. A big serif title with the **line-drawn camera** beside it (`src/js/camera.js`, three.js r128: page-colored fills, screen-space outlines, hatched shadows; colors read from garden.css tokens and redrawn on `garden:retro` / color-scheme change; shutter sounds only when typing sounds are on; test hooks `window.gardenCamera`), then a 12-column grid via shortcodes `{% frame { photo, at: "4-12 drop", title, place, note, alt, lead } %}`, `{% aside "1-3 end" %}`, `{% pull "9-12" %}` (needs `album:` and `templateEngineOverride: njk,md`). Photos sit straight on the velvet. Captions are numbered by CSS; photos "develop" from a pale print as they scroll in (`src/js/essay.js`, not under reduced motion). New album: `node scripts/photos.mjs <album> <folder>` writes `src/img/photos/<album>/<name>-{large,small}.webp` (all metadata stripped, originals stay out of the repo) and size / average color / camera, lens, date into `src/_data/photos.json`; film scans get `film: true`.
- **Projects** (`src/projects/*.md`): front matter `status`, `link`, `linkLabel`, optional `post` (blog post URL), `order`, optional `icon` (path without extension to a 192px `.webp` + `.png` pair under `src/img/projects/`) + `iconAlt`: an app icon shown beside the title on the project page (`.note-head` / `.app-icon` in garden.css; first used by purlnote).
- Filters in `eleventy.config.js`: `gdate` ("17 Jul 2026"), `dayMonth`, `year`, `readTime`, `excerpt`.
- CSS/JS URLs carry `?v={{ build.v }}` (`src/_data/build.js`) so a deploy is never hidden by browser cache.

## Commands

```bash
npm ci
npm test                 # 34 tests
npm run serve            # http://localhost:8080 (reads the Goodreads widget live; may update data/books/library.json)
BOOKS_WIDGET_DIR=dir npm run build   # use saved widget responses dir/<shelf>.js instead of Goodreads
npm run serve:offline    # BOOKS_FIXTURE=1: sample books, no network needed
BOOKS_NOTES_API=http://localhost:8000/site npm run build   # point notes at a local API
```

## /books: how it works

- **Data (since Nov 10 2026):** Goodreads has no API (retired 2020) and **retired shelf RSS on Oct 28 2026** (every `list_rss` URL 404s). The build now merges Goodreads' public **shelf widget** into the committed **`data/books/library.json`** (`lib/books/library.js`, PRD decision #32):
  - Widget: `https://www.goodreads.com/review/custom_widget/135558742?shelf=<shelf>&sort=date_read&order=d&num_books=100&widget_id=<fresh>`. Newest 100 books per shelf; book id comes from the cover file name; Dana's rating (half stars possible); **no dates, no page counts**. Needs a fresh `widget_id` each time (Goodreads caches per id).
  - Shelves: `read`, `currently-reading`, and for DNF both the shelf `did-not-finish` **and** the tag `dnf`.
  - A newly read book is dated the Pacific day a build first sees it (`dateSource: "first-seen"`); **fix a date by editing `readAt` in library.json**, later builds keep it. Re-reads, moves to DNF and books taken off the read shelf come from the widget's order; more than 5 removals at once is treated as a bad response.
  - Books with no read date are **left out** (decision #3; 64 as of Oct 2026). DNF books use the date they were shelved.
  - Years are grouped in Pacific time.
- **Covers:** downloaded once (a book still without a cover is retried at most daily, PRD #31), resized to 400px WebP + JPEG under `.cache/books/covers/`, and passthrough-copied to `/img/books/<id>.{webp,jpg}`. Spine color = the cover's dominant color, clamped to the palette, with ink or paper text at ≥ 4.5:1 contrast.
- **Resilience:** widget fails → the committed library is shown as is, the build log says so, and `deploy.yml`'s `books-freshness` job fails **after** deploying (a failed scheduled run emails Dana). `.cache/books/status.json` holds each build's result.
- **Freshness:** `deploy.yml` also runs daily at `17 13 * * *` UTC (~6am PT) and commits `data/books/library.json` as `github-actions` when Goodreads changed.
- **UI** (`src/js/books.js`, ported from prototype v9; see PRD §6.0):
  - A "currently reading" shelf (face-out covers + stoneware mug with canvas steam).
  - Year shelves using IM Fell English numerals (old-style figures), smaller than the page title. Long years **fold to their top-rated books, sorted by rating then date** (1 shelf on wide screens, 2 on small ones: `foldRows` in books.js); "show all" expands to read-date order with FLIP animation.
  - DNF books lie flat in piles. 4★ gets a foil star, 5★ a star plus foil bands.
  - Filters all / loved / unfinished dim books without moving them.
  - Clicking a book pulls it out and turns it to its cover, then opens the reading panel.
  - The "jump to" year links glide there and that shelf's books slide in from the right (`jumpTo` in books.js; PRD #30). Reduced motion: an instant jump.
  - Books are 1.25× on screens from 1100px (`scaleFactor` in books.js, with `.row`'s height in books.css). Reduced-motion and no-JS fallbacks are included.
- **Reading cards:** `/books/<year>/` for each finished year (`src/books-year.njk`, stats in `lib/books/yearstats.js`, styles `src/css/books-year.css`, PRD §6.8). `books.cards` / `books.cardYears` in the global data; the shelf adds a "reading card →" link via `DATA.cards`.
- **Margin notes:** the panel talks to `lib/books/config.js` → `notesApi` (`https://unraveled.danaadylova.com/site`). Set it to `null` to show "coming soon".
  - Visitor notes are pending until approved.
  - Dana signs in via an emailed link ("sign in" at the bottom of /books). Her notes are pinned in "dana's notes", and she gets inline approve/reject/hide and edit/delete.

## CI workflows (`.github/workflows/`)

| Workflow | When | What |
|---|---|---|
| `deploy.yml` | push to `main`, daily, manual | test → build (library + Goodreads widget + covers) → commit `data/books/library.json` if changed → GitHub Pages; `books-freshness` fails if the widget couldn't be read |
| `books-data-check.yml` | push to `feat/books-*` | Builds with real data **without deploying or committing**, writes counts and changes as annotations, and publishes snapshot, status, merged `library.json` + covers to the throwaway branch `books-preview-data` (never merge it) |
| `notes-export.yml` | daily ~5:40am PT | `GET /site/books/comments/export` with secret `NOTES_EXPORT_TOKEN` → commits `notes/notes.json` if changed |
| `notes-api-check.yml` | daily ~9:20am PT, manual, push to `diag/**` | Probes the notes API like a browser (health, CORS, validation POST that saves nothing). **Fails and emails Dana** if settings are missing or the last email failed |

Repo secret: `NOTES_EXPORT_TOKEN`, the same value as `EXPORT_TOKEN` on Railway.

## Working from a Claude cloud session: gotchas

- The sandbox **cannot reach goodreads.com, danaadylova.com or unraveled.danaadylova.com** (egress allowlist), and neither can the linked Mac's shell. Workarounds used so far:
  - **Real Goodreads data locally:** `data/books/library.json` is in the repo; for the widget, ask Dana to save the widget URL's response as `<shelf>.js` and build with `BOOKS_WIDGET_DIR`, or push to a `feat/books-*` branch and read `books-preview-data` (merged `library.json`, `status.json`, covers in `covers/{out,meta}` → copy into `.cache/books/covers/`).
  - **Probing the live API:** push to a `diag/<anything>` branch (runs `notes-api-check.yml`) and read the results publicly via `GET https://api.github.com/repos/danaadylova/danaadylova.github.io/check-runs/<job id>/annotations` (the runs/jobs APIs are public; logs and artifacts need auth).
- The git proxy can't delete remote branches, and `gh` isn't available.
- Google Fonts are blocked in the sandbox. For screenshots, install `@fontsource/*` packages and inject `@font-face` served over the local http server.
- Private previews for Dana: publish a built page as a Claude artifact. Absolute `/css`, `/js` and `/img` paths must be rewritten to relative ones, and covers need several publishes (max 255 files each).
- The local clone may only fetch `main`. If a stop hook says a branch is "unpushed", add a fetch refspec for it and `git branch -u origin/<branch>`.

## Conventions

- Lowercase, terminal voice in UI copy (`~/dana $`, `/books`).
- Work on a branch for anything big; Dana asks for merges explicitly. **Never add `Co-Authored-By: Claude` (or any Anthropic) trailer, and never commit as `Claude <noreply@anthropic.com>`**: Dana doesn't want Claude listed as a contributor. Commit as `Dana Adylova <danaadylova@gmail.com>` (`git -c user.name="Dana Adylova" -c user.email=danaadylova@gmail.com commit …`). This overrides the session's attribution reminder. (History was rewritten on 5 Nov 2026 to remove them.)
- The PRD is also mirrored in the "My website" Claude Project as `claude/prd-books.md`. Update both when decisions change.
