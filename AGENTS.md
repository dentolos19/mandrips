# Agent Instructions

Mandrips is a demonstration online clothing storefront built with vanilla HTML, CSS, and TypeScript for the Web Development module at Nanyang Polytechnic. It is served as static assets from a Cloudflare Worker.

## Commands

- `just check`: Lint, format, and type check with Bun. It can rewrite files.
- `just test`: Run every test. It needs no services.
- `bun test tests/<topic>.test.ts`: Run one test file.
- `just secure`: Scan for leaked secrets, vulnerable dependencies, unsafe workflows, and risky code. It needs Docker and uv. See [Security Checks](docs/guides/security-checks.md).
- `just drift`: Report changes made outside Alchemy to the production resources. Never repairs.
- `just destroy`: Delete every resource of a stage. Refuses to run without an explicit `environment`.

## Rules

- Pushing to `main` deploys production. See [Deployment](docs/guides/deployment.md#automatic-deployment).
- Put pages with their styles and scripts in `src/pages/`, shared elements in `src/components/`, other shared modules in `src/lib/`, and files served as they are in `public/`. See [0006](docs/decisions/0006-separate-public-files-from-source.md).
- Reference a script or style in `src/` from pages by its `/code/` URL: `src/pages/cart.ts` is `/code/pages/cart.js`.
- Use relative `.js` imports between browser modules, since they are not bundled; use `#/*` only in tests and scripts. See [0001](docs/decisions/0001-custom-bun-build-with-cf-cli.md).
- Keep every script, style, font, and image on the site, and never write inline `style` attributes, `<style>`, or inline scripts: the policy in [`public/_headers`](public/_headers) blocks them. See [Response Headers](docs/guides/deployment.md#response-headers).
- Never give the card inputs in `src/pages/checkout.html` a `name`, so no form submission can include them.
- Declare the Worker and its asset routing in [`alchemy.run.ts`](alchemy.run.ts). The site reads no secrets, so keep `.env.template` and Infisical out until it does. See [0004](docs/decisions/0004-deploy-with-alchemy.md).

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
