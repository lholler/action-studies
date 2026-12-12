# Action Studies

**Studying the art of action.** An open research notebook by Lilian, a tech founder and aspiring stunt performer training towards the British Stunt Register.

An educational archive of action sequence studies, exploring movement, performance, choreography and filmmaking. This project celebrates a collaborative craft and documents learning; it is not professional stunt instruction.

## Run locally

Requires Node.js 20 or newer. No dependencies or installation step.

```sh
npm run build
npm run dev
```

Open http://127.0.0.1:4173. Run `npm run check` for content and asset validation.

## Project structure

- `content/sequences/*.md`: source of truth; Markdown with JSON frontmatter (a YAML-compatible subset).
- `dist/index.html`, `dist/styles.css`, `dist/app.js`: accessible responsive interface, served directly.
- `scripts/build.mjs`: builds the search index, copies Markdown downloads and project documents.
- `dist/assets/`: reference imagery, with original source URLs in each study.
- `dist/config.json`: public repository URL, used for corrections and file history.
- `.openai/hosting.json`: static Site deployment configuration.

The interface provides text search, combined metadata filters, sorting, grid/list views, shareable search URLs, individual sequence routes, an interactive observation timeline, About and Contribute pages. Search and filters run locally in the browser. No analytics or tracking. View preference is stored locally when browser storage is available.

## Adding a study

Copy a complete file from `content/sequences/`, use a unique slug and change its metadata and Markdown. Keep the JSON frontmatter valid. Run `npm run build` and `npm run check`, then open a pull request. The contribution guide describes evidence standards.

Each entry includes film, year, type, disciplines, movements, cinematography style, credits status, timeline, source references, image attribution and revision information. Unknown credits must stay unverified. JSON frontmatter is intentionally used to avoid a parsing dependency. The body supports paragraphs, third-level headings, bold text and unordered lists. Raw HTML is escaped.

## Content status

The initial six studies are **illustrative design content**, not completed research. Timings are fictional scene-relative offsets, not verified film or linked-video timestamps. Tags are illustrative browsing metadata. These entries remain visibly marked until replaced with properly sourced studies. The current content build deliberately requires `illustrative: true`; publishing completed research requires a reviewed extension of the evidence schema and validation. No film footage is hosted.

## Deployment

Serve `dist/` as a static directory. The build has no framework runtime and uses hash routes, so it needs no server rewrite rules. Google Fonts are requested remotely, with system font fallbacks. Reference images are bundled locally. Sites identity is stored in `.openai/hosting.json`. GitHub is an additional public source mirror. The “Suggest a correction” control opens a GitHub issue draft; visitors submit it themselves.

## Rights

Code and original project text are MIT-licensed. Third-party film imagery, names and linked source materials retain their respective rights and are excluded from that licence. Every study provides image attribution. See `CONTENT_POLICY.md` and `CONTRIBUTING.md`.
