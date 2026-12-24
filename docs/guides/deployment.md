# Deployment

[Alchemy](https://alchemy.run) deploys the site from [`alchemy.run.ts`](../../alchemy.run.ts) as the `mandrips-app` Worker on `mandrips.dennise.me`. It runs the [Bun build](../../scripts/build.ts) and uploads `dist` as static assets, with no Worker script. See [0004](../decisions/0004-deploy-with-alchemy.md).

| Command                           | Action                                                               |
| --------------------------------- | -------------------------------------------------------------------- |
| `just plan`                       | Preview the changes `just deploy` would make, with the same options. |
| `just drift`                      | Report changes made outside Alchemy to the `production` stage.       |
| `just deploy`                     | Deploy the `production` stage.                                       |
| `just environment=staging deploy` | Deploy a separate `staging` stage.                                   |
| `just environment=<name> destroy` | Delete every resource of a stage. Without `environment`, it refuses. |

## Stages

`environment` selects the stage and the dotenv file: `.env` by default, or `.env.<name>` when set. An empty environment or `production` deploys the `production` stage; any other name deploys its own stage. `workerName` in `alchemy.run.ts` is the only hard-coded name. The `production` stage's Worker is `mandrips-app`, and every other stage appends its name, such as `mandrips-app-staging`. The stack adopts nothing, so a name that already exists in Cloudflare fails the deploy instead of taking over a live Worker. Only `production` is served on `mandrips.dennise.me`; other stages use their `workers.dev` URL.

Deployed stages keep their state in the `denizen-state` Worker at `state.dennise.me`, which every project shares and the Denizen repository provisions, so CI and every machine with the Cloudflare credentials use the same state. Secrets stored in state are encrypted with `ALCHEMY_PASSWORD`; keep it in a password manager, since losing it loses access to them. The deployment token needs access to Workers Scripts and the `mandrips.dennise.me` zone's Workers routes.

## Credentials

The site reads no secrets, so it has no Infisical project and no `.env.template`. Supply `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `ALCHEMY_PASSWORD` through the process environment or a local `.env`.

## Asset Routing

A path without a matching file serves [`404.html`](../../src/pages/404.html) with a 404 (`notFoundHandling: "404-page"`). No page relies on a fallback: every link and redirect names a real `.html` file or `/`. HTML handling is Cloudflare's default, `auto-trailing-slash`, so `/products` serves `products.html`.

To add redirects, put a `_redirects` file in `public`; the build copies it into `dist`.

## Response Headers

[`public/_headers`](../../public/_headers) sets the security headers and cache rules, and the build copies it into `dist`. `alchemy dev` reads it only at startup, so restart `just start` after editing it.

The content security policy allows only same-origin scripts, styles, fonts, and images, plus the home page video from `image.uniqlo.com`. `form-action 'none'` blocks every native form submission; dialogs with `method="dialog"` still work. Cloudflare features that inject scripts, such as Web Analytics or Rocket Loader, would be blocked until the policy allows them.

Images under `/assets/` cache for a day. Pages, scripts, styles, and data keep Cloudflare's default of revalidating on every request. Nothing is `immutable`, because no file name carries a content hash, and the unhashed modules import each other, so a cached copy could mismatch a newer one.

## Production Protection

The `production` stage's Worker has `RemovalPolicy.protect`, so a plan that would replace or delete it fails before anything changes, including `just destroy` and a prop change that forces a replacement. The policy shows as a no-op in `just plan`. Other stages are not protected. To remove or replace the production Worker on purpose, drop `protect` from `alchemy.run.ts`, deploy, then make the change.

## Drift Check

The [Alchemy Drift workflow](../../.github/workflows/drift.yml) runs `just drift` every Saturday at 00:00 UTC, and on demand. It reports changes made outside Alchemy, such as a dashboard edit to the Worker or its domain, without repairing them. It exits 2 when it finds drift and 3 when an interrupted deploy left a resource unchecked, which fails the job and notifies the repository owner. It uses the repository's deployment secrets, not the `Production` environment. To repair drift, run `just drift --repair` from a workstation, or deploy. Never add `--repair` or `--yes` to the workflow.

## Automatic Deployment

A push to `main` runs the [Alchemy Deployment workflow](../../.github/workflows/deploy.yml) after the [Quality Gate](../../.github/workflows/test.yml) passes. It uses the GitHub `Production` environment, sets the deployment credentials from repository secrets, and runs `just deploy --yes`, since a push to `main` approves the plan printed in the log. A second push waits for the running deployment instead of cancelling it, so an apply is never cut short. A manual run deploys the selected branch.
