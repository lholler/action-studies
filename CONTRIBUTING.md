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

The current six entries are illustrative only and the build enforces that status. Before adding a completed research entry, propose an evidence-schema change with claim-level citations and timestamp/edition fields; do not silently remove the illustrative labels.

## Voice

Write as someone learning publicly. Avoid presenting Lilian as an established stunt professional or an instructor. Celebrate collaborative work, welcome corrections and avoid speculation about injury, risk or a performer’s identity. Discuss cinematic choices rather than teaching someone how to attempt a stunt.

## Review and version history

Changes are reviewed through pull requests. Git commits and per-file history form the public record. Cite significant corrections in the pull request and update the entry’s version and updated date. Keep a respectful tone and avoid sharing private personal details.

## Local development

Node.js 20+; no dependencies. `npm run build`, `npm run check`, then `npm run dev`. Test search, combined filters, empty states, direct links, timeline controls, Markdown downloads and mobile layout when changing the interface.
