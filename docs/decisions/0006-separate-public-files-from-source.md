# 0006. Separate Public Files From Source

- Status: Accepted
- Date: 2026-12-24

## Context

The build copied all of `src` into `dist`, so images, data, pages, and code shared one folder, and the shared modules sat beside the page scripts in `src/code/`. The other projects keep files served as they are in `public/` and split `src/` into `components/`, `lib/`, and their pages.

## Decision

- Keep files served as they are in `public/`, and pages with their own styles and scripts in `src/pages/`. Shared elements go in `src/components/` and other shared modules in `src/lib/`.
- Keep every public URL. The build moves pages to the root of the site and puts the rest of `src` under `/code`, so the pages still load `/code/main.js` and `/code/pages/*.js`. Serving code from the root instead was rejected, because it would change every script and style URL for no benefit.
- Keep the unbundled build of [0001](0001-custom-bun-build-with-cf-cli.md).

## Consequences

- The shared modules moved from `/code/*.js` to `/code/lib/*.js`. Only other modules import them.
- The build ignores a file in `src` that is not HTML, CSS, or TypeScript. Such a file belongs in `public/`.
