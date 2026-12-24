# Local Development

This guide covers what goes beyond the [README Setup](../../README.md#setup). Product behavior is in [`PRODUCT.md`](../../PRODUCT.md).

## Local Stage

- `just start` runs `alchemy dev` from [`alchemy.run.ts`](../../alchemy.run.ts). Alchemy builds the site once and serves `dist` from a local Worker on port 3000 with the deployed asset routing. The stage's state stays in `.alchemy/`, and nothing is created in Cloudflare.
- `alchemy dev` does not watch the source, so `just start` also runs `bun scripts/build.ts --watch`, which rebuilds `dist` on every change. An edited file shows on the next request; restart `just start` after adding a file, since the local Worker reads its asset list at startup.

## Source and URLs

The [Bun build](../../scripts/build.ts) writes `dist` without bundling. See [0001](../decisions/0001-custom-bun-build-with-cf-cli.md) and [0006](../decisions/0006-separate-public-files-from-source.md).

| Source                    | URL                         |
| ------------------------- | --------------------------- |
| `public/assets/logo.svg`  | `/assets/logo.svg`          |
| `src/pages/cart.html`     | `/cart` and `/cart.html`    |
| `src/pages/cart.{css,ts}` | `/code/pages/cart.{css,js}` |
| `src/lib/cart.ts`         | `/code/lib/cart.js`         |

## Checks

- `just check` runs lint fixes, formatting, and type checks with Bun. It can rewrite files.
- `just test` runs the suites in `tests/*.test.ts`, including one that builds `dist` and checks that every module import resolves.
- `just secure` runs the [security checks](security-checks.md).
- The [Quality Gate](../../.github/workflows/test.yml) runs `just check` and `just test` on pull requests and before every deployment.
