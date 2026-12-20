# Deployment

[Alchemy](https://alchemy.run) deploys the site from [`alchemy.run.ts`](../../alchemy.run.ts) as the `mandrips-app` Worker on `mandrips.dennise.me`. It runs the [Bun build](../../scripts/build.ts) and uploads `dist` as static assets, with no Worker script. See [0004](../decisions/0004-deploy-with-alchemy.md).

| Command                           | Action                                                               |
| --------------------------------- | -------------------------------------------------------------------- |
| `just plan`                       | Preview the changes `just deploy` would make, with the same options. |
| `just deploy`                     | Deploy the `production` stage.                                       |
| `just environment=staging deploy` | Deploy a separate `staging` stage.                                   |
| `just environment=<name> destroy` | Delete every resource of a stage. Without `environment`, it refuses. |

## Stages

`environment` selects the stage and the dotenv file: `.env` by default, or `.env.<name>` when set. An empty environment or `production` deploys the `production` stage; any other name deploys its own stage. `workerName` in `alchemy.run.ts` is the only hard-coded name. The `production` stage's Worker is `mandrips-app`, and every other stage appends its name, such as `mandrips-app-staging`. The stack adopts nothing, so a name that already exists in Cloudflare fails the deploy instead of taking over a live Worker. Only `production` is served on `mandrips.dennise.me`; other stages use their `workers.dev` URL.

Deployed stages keep their state in Cloudflare, in the `mandrips-state` Worker, so CI and every machine with the Cloudflare credentials share it. Secrets stored in state are encrypted with `ALCHEMY_PASSWORD`; keep it in a password manager, since losing it loses access to them. The deployment token needs access to Workers Scripts and the `mandrips.dennise.me` zone's Workers routes.

## Credentials

The site reads no secrets, so it has no Infisical project and no `.env.template`. Supply `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `ALCHEMY_PASSWORD` through the process environment or a local `.env`.

## Asset Routing

A path without a matching file serves `index.html` with a 200 (`notFoundHandling: "single-page-application"`). HTML handling is Cloudflare's default, `auto-trailing-slash`, so `/products` serves `products.html`. To add headers or redirects, put a `_headers` or `_redirects` file in `src`; the build copies it into `dist`.

## Automatic Deployment

A push to `main` runs the [Alchemy Deployment workflow](../../.github/workflows/deploy.yml) after the [Quality Gate](../../.github/workflows/test.yml) passes. It uses the GitHub `Production` environment, sets the deployment credentials from repository secrets, and runs `just deploy --yes`, since a push to `main` approves the plan printed in the log. A manual run deploys the selected branch.
