# Action Studies

**Studying the art of action.** An open research notebook by Lilian, a tech founder and aspiring stunt performer training towards the British Stunt Register.

[Open the live site](https://action-studies-lilian.lilianbuilds.chatgpt.site)

## Watch → review → publish

The public homepage is a vertical, scrollable watch feed of sourced clips. Select **Study this sequence** to enter the private editor. Notes autosave to the database. **Note this moment** pauses the YouTube player and captures a clip-relative timestamp. A publication preview separates private drafts from public studies. Publishing adds the reviewed notes to the searchable library immediately, without a deployment.

The watch queue includes official scene clips and clearly labelled research references from Marvel Entertainment, James Bond 007, Star Wars and HBO. The first three priorities are the Trial of Seven, Luke vs Vader on Bespin, and Brienne vs the Hound. HBO making-of and cast-commentary references are explicitly distinguished from uninterrupted scene footage. Footage is embedded from its publisher; the project does not download or host movie video. Embedding and autoplay can be limited by the publisher, browser or region; every clip includes a direct source link. Playback starts after a visitor selects a scene, then follows the feed with one player active at a time.

The six original sample studies remain explicitly illustrative. They are separate from real editor-published research. No test breakdowns are included in the live database.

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

Sites supplies authenticated visitor headers and handles `/signin-with-chatgpt`, `/signout-with-chatgpt` and the callback. The Worker authorizes every editor read and write against a server-side `EDITOR_EMAIL` secret, plus the authenticated site-specific user ID. Sign-in alone does not grant editing access. The Site remains publicly readable. Write requests require same-origin JSON and an editor request header.

Configure `EDITOR_EMAIL` through the native Sites environment tool. Never put an editor email, token or runtime secret in browser code or source metadata. `.openai/hosting.json` declares the `DB` D1 binding. Sites provisions D1 and applies the generated migrations during publication. For local schema changes, run `npm run db:generate`, inspect the generated SQL, and restart the local preview to apply pending local migrations. Applied migrations must not be modified.

## Checks

`npm run check` validates the repository content and assets. `npm test` runs the Worker against isolated in-memory SQLite databases and verifies private access boundaries, CSRF rejection, draft persistence, stale-write conflicts, publication validation, idempotency, public snapshots, history and Markdown portability. Browser QA covers playback, scrolling, timestamp capture, sign-in, saving, preview and publication in a separate local database.

## Rights and purpose

This is a public learning project about cinematic movement and storytelling, not professional stunt instruction. Code and original project text are MIT-licensed. Third-party film imagery, names and linked materials retain their respective rights and are excluded from that licence. See `CONTENT_POLICY.md` and `CONTRIBUTING.md`.
