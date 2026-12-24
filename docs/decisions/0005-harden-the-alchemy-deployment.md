# 0005. Harden the Alchemy Deployment

- Status: Accepted
- Date: 2026-12-21
- Amends: [0004](0004-deploy-with-alchemy.md)

## Context

An audit of the Alchemy deployment found five gaps. Unknown paths returned the storefront with a 200, so crawlers saw soft 404s. Images revalidated on every request. A second push to `main` cancelled a deployment mid-apply. Nothing stopped a plan from deleting the production Worker. Nothing noticed edits made in the Cloudflare dashboard.

## Decision

- `notFoundHandling` is `404-page`, and [`src/pages/404.html`](../../src/pages/404.html) is the page. No code relied on the fallback: every link and redirect names a real `.html` file or `/`, and the data file is fetched by its exact path.
- [`public/_headers`](../../public/_headers) caches `/assets/*` for a day. Nothing is `immutable`, because no file name carries a content hash. Pages and unhashed scripts keep revalidating.
- The deployment workflow no longer cancels a running deployment.
- The production Worker has `RemovalPolicy.protect`. Other stages do not, so they can still be destroyed.
- A weekly [drift workflow](../../.github/workflows/drift.yml) runs `just drift` and fails when it finds drift. It never repairs.
- `observability` sets `enabled: true`, which the object had omitted.

### Alternatives Considered

- **Keep the single-page fallback.** It hides broken links from users and search engines, and nothing needs it.
- **Fingerprint the build output and mark it `immutable`.** It would need a build step that rewrites every reference, for a site whose only heavy files are images.
- **Run the drift check in the `Production` environment.** The environment holds no secrets and has no branch policy, so it adds nothing and would make a scheduled job wait on deployment rules.
- **Protect only the state Worker.** It is not declared in this stack, so the policy cannot reach it.

## Consequences

- Unknown paths return a 404, so a mistyped link no longer shows the storefront.
- An edited image can take a day to show for visitors who already cached it.
- Deleting the production Worker needs two deployments: one without `protect`, then the removal.
- The drift job needs the deployment token, because reading state uploads a short-lived Worker.

### References

- [Deployment](../guides/deployment.md).
