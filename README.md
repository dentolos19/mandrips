<img alt="Mandrips" src="banner.png">

---

Mandrips is a demonstration online clothing storefront, built as an assignment for the Web Development module at Nanyang Polytechnic. It is non-commercial and not affiliated with Uniqlo.

The site is plain HTML, CSS, and TypeScript, with no framework or backend.

## Features

- **Catalog**: Browse products filtered by type and price range.
- **Product Pages**: Pick a color and size, then add the item to the cart.
- **Size Guide**: Check measurements before choosing a size.
- **Cart**: Review items and the total, kept in local storage.
- **Mock Checkout**: Fill in a checkout form and get a receipt with an order number, without any payment.

## Tech Stack

- [Bun](https://bun.sh) for the build script, tests, linting, formatting, and type checking.
- [TypeScript](https://www.typescriptlang.org) for browser modules, compiled without bundling.
- [Cloudflare Workers](https://developers.cloudflare.com/workers) for hosting the static assets.
- [Alchemy](https://alchemy.run) for deploying the Worker.
- [Font Awesome](https://fontawesome.com) for icons and [Inter](https://rsms.me/inter) for text, both served from the site.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.5 or newer
- [Just](https://just.systems)

### Setup

1. Run `just setup` to install packages.

   ```sh
   just setup
   ```

2. Run `just start` and open http://localhost:3000.

   ```sh
   just start
   ```

## Documentation

- [Agent Instructions](AGENTS.md)
- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)

## License

Licensed under the [MIT License](LICENSE).
