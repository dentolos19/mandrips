# Agent Instructions

Mandrips is a demonstration online clothing storefront built with vanilla HTML, CSS, and TypeScript for the Web Development module at Nanyang Polytechnic. It is served as static assets from a Cloudflare Worker.

## Commands

- `just setup`: Installs dependencies.
- `just install`: Installs dependencies from the frozen lockfile.
- `just start`: Serves the site through `alchemy dev` on port 3000 and rebuilds `dist` when sources change.
- `just check`: Lints, formats, and type-checks.
- `just test`: Runs the Bun tests.
- `just secure`: Scans for leaked secrets, vulnerable dependencies, unsafe workflows, and risky code. See [Security Checks](docs/guides/security-checks.md).
- `just plan`: Previews what `just deploy` would create or change.
- `just drift`: Reports changes made outside Alchemy to a stage, without repairing them.
- `just deploy`: Builds the site and deploys it with Alchemy. Set `environment=<name>` to deploy another stage.
- `just destroy`: Deletes every resource of a stage. Refuses to run without an explicit `environment`.

## Stack

Static HTML pages with plain CSS and TypeScript browser modules, built by a custom Bun script and deployed to Cloudflare Workers as static assets with Alchemy.

## Rules

- Author browser modules in `src/code/**/*.ts` and reference them from pages by their `/code/*.js` URLs.
- Use relative `.js` imports between browser modules, since they are not bundled; use `#/*` only in tests and scripts. See [0001](docs/decisions/0001-custom-bun-build-with-cf-cli.md).
- Keep every script, style, font, and image on the site, and never write inline `style` attributes, `<style>`, or inline scripts: the policy in [`src/_headers`](src/_headers) blocks them. See [Response Headers](docs/guides/deployment.md#response-headers).
- Never give the card inputs in `src/checkout.html` a `name`, so no form submission can include them.
- Declare the Worker and its asset routing in [`alchemy.run.ts`](alchemy.run.ts). The site reads no secrets, so keep `.env.template` and Infisical out until it does. See [0004](docs/decisions/0004-deploy-with-alchemy.md).

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
