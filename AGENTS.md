# Agent Instructions

Mandrips is a demonstration online clothing store built with vanilla HTML, CSS, and TypeScript for the Web Development module at Nanyang Polytechnic. It is served as static assets from a Cloudflare Worker.

## Commands

- `just check`: Lints, formats, and type checks. It can rewrite files.
- `just test`: Runs every test. It needs no services.
- `bun test tests/<topic>.test.ts`: Runs one test file.
- `just secure`: Runs the [security checks](docs/guides/security-checks.md). It needs Docker and uv.

## Rules

- Pushing to `main` deploys production.
- Pages load scripts and styles from `/code/`, which mirrors `src/`: `src/pages/cart.ts` is `/code/pages/cart.js`. Files in `public/` keep their paths. See [0006](docs/decisions/0006-separate-public-files-from-source.md).
- Use relative `.js` imports between browser modules, since they are not bundled. Use `#/*` only in tests.
- Never write inline `style` attributes, `<style>`, or inline scripts, or load a file from another site. The [content security policy](docs/guides/deployment.md#response-headers) blocks them, except the home page video.
- Never give the card inputs in `src/pages/checkout.html` a `name`, so no form submission can include them.

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
