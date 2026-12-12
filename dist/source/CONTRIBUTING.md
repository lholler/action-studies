# Contributing to Action Studies

Thank you for helping make this notebook more accurate and useful. Contributions should be curious, appreciative and clear about uncertainty.

## Corrections

Use the correction button on a study to draft a GitHub issue. Include the film or show, scene, viewing edition, exact timestamp, proposed correction and a source. Prefer official credits, primary interviews and behind-the-scenes material. A source should support the specific claim.

## Breakdowns

1. Copy a complete Markdown file in `content/sequences/` and choose a unique slug.
2. Preserve the metadata shape. Use arrays for disciplines, movements, performers and coordinators. Use `Not yet verified` for unknown credits; never guess.
3. Add an overview and narrative context, sequence-specific people, a timestamped observation timeline, performance analysis, filmmaking analysis, personal learning notes and sources.
4. Clearly distinguish confirmed facts, personal observations and unverified interpretations. Record the viewing edition and whether timestamps are film-relative or clip-relative.
5. Cite the source next to each factual claim, including where possible the source timestamp or passage. Add a source and rights note for each image. Do not upload movie footage or assume a third-party still is covered by the code licence.
6. Run `npm run build` and `npm run check`. Open a pull request describing your changes, sources and validation.

The current six repository entries are illustrative only. Never remove that label without replacing the sample text and offsets with reviewed research. Real entries require a viewing reference, source-backed credits, labelled timeline evidence and named source links. The owner can also write and publish studies through the private review workspace. Runtime studies are stored in the database and can be exported as Markdown; they are not automatically committed to GitHub. Private drafts never appear in the public index or history.

## Voice

Write as someone learning publicly. Avoid presenting Lilian as an established stunt professional or an instructor. Celebrate collaborative work, welcome corrections and avoid speculation about injury, risk or a performer’s identity. Discuss cinematic choices rather than teaching someone how to attempt a stunt.

## Review and version history

Changes are reviewed through pull requests. Git commits and per-file history form the public record. Cite significant corrections in the pull request and update the entry’s version and updated date. Keep a respectful tone and avoid sharing private personal details.

## Local development

Node.js 22.13+ with node:sqlite support. Run `npm ci`, `npm run build`, `npm run check`, `npm test`, then `npm run dev`. The development server simulates editor sign-in and uses an ignored local SQLite database; deployed authentication is handled by Sites. Test search, combined filters, empty states, direct links, timeline controls, Markdown downloads and mobile layout when changing the interface.

## Watch catalogue

Add sourced clips in `content/clips/catalogue.json` with a unique ID, film/show, release year, YouTube video ID, publisher, source title and source URL. Verify the publisher and embedding availability. The catalogue contains source metadata, not performer credits or completed analysis. All clips start as awaiting breakdown until a reviewed study is published.

## Database changes

Update `db/schema.ts` and run `npm run db:generate`. Inspect and commit the SQL and Drizzle metadata. Migrations must be bounded schema changes; do not seed film or test records in migrations. Append new migrations rather than editing applied history.
