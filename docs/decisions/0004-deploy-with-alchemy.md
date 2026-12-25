# 0004. Deploy With Alchemy

- Status: Accepted
- Date: 2026-12-20
- Supersedes: [0002](0002-pin-wrangler-for-cf-beta.md), [0003](0003-deploy-without-secrets-file.md), and the `cf` CLI in [0001](0001-custom-bun-build-with-cf-cli.md). The custom Bun build stays.

## Context

Mandrips deployed with the pinned `cf` 1.0.0-beta.26 CLI from `cloudflare.config.ts`, which set the Worker name, custom domain, observability, and single-page-application fallback. `cf` delegates to Wrangler, so a second file, `wrangler.config.ts`, supplied the asset directory and the local port, and Wrangler stayed pinned to 4.162.0 for the beta's build output. Pennywise, Eco Primers, and the user's other Cloudflare apps deploy with Alchemy. The user asked on December 20, 2026 to align Mandrips with them.

## Decision

[`alchemy.run.ts`](../../alchemy.run.ts) declares the site with Alchemy 2.0.0-beta.88 as a `Website.StaticSite`: an assets-only Worker with no script. Alchemy runs [`scripts/build.ts`](../../scripts/build.ts) and uploads `dist`, skipping the build when no source changed. The assets keep the old routing: `notFoundHandling` is `single-page-application`, so a missing path serves `index.html` with a 200, and HTML handling stays Cloudflare's default, `auto-trailing-slash`. The site has no `_headers` or `_redirects` file. `just plan`, `just deploy`, and `just destroy` run Alchemy for a stage chosen by `environment`.

The app deploys as a new Worker, `mandrips-app` in `production` and `mandrips-app-<stage>` elsewhere, and the stack adopts nothing. Only `production` is served on `mandrips.dennise.me`; other stages use `workers.dev`. Deployed state lives in the `mandrips-state` Worker, encrypted with `ALCHEMY_PASSWORD`; `alchemy dev` keeps its state on the machine.

The conventions read application secrets from Infisical. The site reads no secrets, so it has no Infisical project, no Infisical provider, and no OIDC login in the workflow. The stack reads only `ALCHEMY_PASSWORD`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_API_TOKEN` from the process environment, and the workflow sets them from repository secrets.

`alchemy dev` builds once and serves `dist` from a local Worker on port 3000 with the same asset routing. It watches only `alchemy.run.ts` and its imports, so `just start` also runs the build script in watch mode beside it, as Eco Primers does for its client scripts.

### Cutover

Production cut over on December 20, 2026. `mandrips-app` was deployed from a workstation, served on `workers.dev`, and checked against the live site. Then `mandrips.dennise.me` moved to it in one call to the Workers domains API with `override_existing_origin`, with no failed requests, and the user asked for the old `mandrips` Worker to be deleted the same day.

### Alternatives Considered

- **Adopt the existing `mandrips` Worker.** Alchemy uploads a placeholder that answers every request with a 503 until the real upload finishes, as Space Tekong found, and renaming an adopted Worker later replaces and deletes it.
- **Detach the domain, then deploy.** The site is down until the new Worker attaches it.
- **Keep the `cf` CLI.** It works, but Mandrips would be the only app on it, with Wrangler pinned for a beta.
- **Declare a plain `Worker` with an assets directory and build in the `Justfile`.** `StaticSite` runs the build inside Alchemy, so `just deploy` and the workflow need no separate build step.
- **Serve `dist` from the watch script in development.** A hand-written server would only imitate Cloudflare's asset routing, while the local Worker runs the real one.
- **Add an empty Infisical project.** It would hold no secrets and add a login step to every deployment.

## Consequences

- One file describes the infrastructure, and a stage is one command away for testing.
- `cf`, Wrangler, `cloudflare.config.ts`, and `wrangler.config.ts` are gone.
- In development, an edited file shows on the next request, but a new file under `src` needs `just start` to restart, since the local Worker reads its asset list at startup.
- Losing `ALCHEMY_PASSWORD` loses access to the secrets stored in state.
- Rolling back means redeploying `a2a32ab` with the `cf` CLI, which recreates the `mandrips` Worker, and moving the domain back.
- When the site first reads a secret, add `.env.template`, the variable on the Worker's `env`, and an Infisical project with the workflow's OIDC login, as in Pennywise, then supersede this record.
- On December 25, 2026, the production Worker was renamed in place from `mandrips-app` to `mandrips`, because the app's main resources share its plain name. Cloudflare kept the Worker's ID, domains, and data. Mentions of `mandrips-app` in earlier text use the old name.

### References

- [Deployment](../guides/deployment.md).
- [Alchemy Deployment Workflow](../../.github/workflows/deploy.yml).
