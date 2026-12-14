# Action Studies

**Studying the art of action.** An open research notebook by Lilian, a tech founder and aspiring stunt performer training towards the British Stunt Register.

[Open the live site](https://action-studies-lilian.lilianbuilds.chatgpt.site)

## Watch → review → publish

The app is one screen: search, topic tabs, a private Take3 row and movie clips. Clips play in an overlay; the autosaving review editor also opens over the same screen. Extra editorial pages and separate browsing sections are no longer part of the interface. Select **Study this sequence** to enter the private editor. Notes autosave to the database. **Note this moment** pauses the YouTube player and captures a clip-relative timestamp. A publication preview separates private drafts from public studies. Publishing adds the reviewed notes to the searchable library immediately, without a deployment.

The watch queue includes official scene clips and clearly labelled research references from Marvel Entertainment, James Bond 007, Star Wars and HBO. Priorities include the Trial of Seven, Brienne vs the Hound, and one Star Wars duel per trilogy: Yoda vs Count Dooku (2002), Luke vs Vader on Bespin (1980), and Rey vs Kylo Ren (2015). HBO making-of and cast-commentary references are explicitly distinguished from uninterrupted scene footage. Footage is embedded from its publisher; the project does not download or host movie video. Embedding and autoplay can be limited by the publisher, browser or region; every clip includes a direct source link. Playback starts after a visitor selects a scene, then follows the feed with one player active at a time.

The six original sample studies remain explicitly illustrative. They are separate from real editor-published research. No test breakdowns are included in the live database.

## Tags and Take3

Tags are the shared navigation layer for watch references, public studies and private practice takes. Select a topic in the **Notebook** menu bar, use **More topics** for the full tag list, or select several tags in the library using **Match all** / **Match any**. Search and filters have shareable URL state. Chinese martial arts is a child of Martial arts and is assigned to the Shang-Chi bus reference. Canonical labels, aliases and grouping live in `worker/tags.js`; unrecognized custom tags are allowed. Legacy discipline, movement and cinematography fields remain searchable. Tags describe research topics, not verified production methods.

Every tag page places **Take3**, Lilian’s private practice videos and learning notes, above **Movie references & examples**. The owner can upload MP4, WebM or MOV files up to 25 MiB. Playback support depends on the video codec. Take metadata is stored in D1; video bytes are stored in private R2 and served only after owner authorization, with byte ranges for seeking. Pending uploads never appear as completed takes. Practice videos are never published by the breakdown publication flow. Local preview files persist in ignored `.local/practice/`.

`content/references.json` contains recent-film suggestions with official links and proposed study questions, clearly distinguished from completed analysis. The Star Wars comparison page links three official excerpts and common viewing questions without inventing analysis or credits.

## Run locally

Node.js 22.13 or newer with `node:sqlite` support is required. Runtime code has no package dependencies; Drizzle is used for migration generation.

```sh
npm ci
npm run build
npm test
npm run dev
```

Open http://localhost:4173. Local preview sign-in simulates an editor and persists to ignored `.local/notebook.sqlite`. This simulation exists only in `scripts/serve.mjs` and is not deployed. Hosted sign-in is owned by Sites.

## Source structure

- `web/`: the browser interface, styles and attributed reference images.
- `worker/`: request authorization, private drafts, publication, Markdown exports and public history.
- `content/clips/catalogue.json`: sourced video catalogue with original publisher URLs.
- `content/sequences/*.md`: repository-authored studies with JSON frontmatter, a YAML-compatible subset.
- `db/schema.ts` and `drizzle/`: schema and append-only generated migrations.
- `scripts/build.mjs`: builds the application and bundles assets in a portable Worker module.
- `scripts/serve.mjs`: local preview; `scripts/local-db.mjs`: a D1-compatible SQLite adapter used by preview and tests.
- `tests/notebook.test.mjs`: privacy, authorization, revision conflicts and publication checks.
- `dist/`: generated deployment output, including the Worker and embedded asset bundle.

## Data and portability

Editor-created working drafts are private database records. Published snapshots appear through `/api/library`; `/api/markdown/:slug` exports a full study as Markdown with structured metadata. `/api/history/:slug` exposes published revisions only. Runtime records survive code deployments and are not automatically committed to GitHub. Repository studies and the clip catalogue can be changed through pull requests.

Draft revisions prevent one tab from silently overwriting another. Publications are immutable snapshots: editing a saved draft leaves the current public version untouched. Publishing again adds a new version. Repeating a publish request for the same saved draft is idempotent.

## Hosted identity and configuration

Sites supplies authenticated visitor headers and handles `/signin-with-chatgpt`, `/signout-with-chatgpt` and the callback. The Worker authorizes every editor read and write against a server-side `EDITOR_EMAIL` secret, plus the authenticated site-specific user ID. Sign-in alone does not grant editing access. The Site remains publicly readable. Writes require the same origin and an editor request header; metadata uses JSON, and video uploads use validated video MIME types with a capped request body.

Configure `EDITOR_EMAIL` through the native Sites environment tool. Never put an editor email, token or runtime secret in browser code or source metadata. `.openai/hosting.json` declares the `DB` D1 and `BUCKET` R2 bindings. Sites provisions storage and applies the generated migrations during publication. For local schema changes, run `npm run db:generate`, inspect the generated SQL, and restart the local preview to apply pending local migrations. Applied migrations must not be modified.

## Checks

`npm run check` validates the repository content and assets. `npm test` runs the Worker against isolated in-memory SQLite databases and verifies private access boundaries, CSRF rejection, draft persistence, stale-write conflicts, publication validation, idempotency, public snapshots, history, Markdown portability, tag inheritance, and private practice upload/streaming boundaries. Browser QA covers playback, scrolling, timestamp capture, sign-in, saving, preview and publication in a separate local database.

## Rights and purpose

This is a public learning project about cinematic movement and storytelling, not professional stunt instruction. Code and original project text are MIT-licensed. Third-party film imagery, names and linked materials retain their respective rights and are excluded from that licence. See `CONTENT_POLICY.md` and `CONTRIBUTING.md`.
