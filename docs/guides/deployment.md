# Deployment

A push to `main` deploys production once the [Quality Gate](../../.github/workflows/test.yml) passes. [Alchemy](https://alchemy.run) then builds the site and updates every resource declared in [`alchemy.run.ts`](../../alchemy.run.ts). Preview a deployment with `just plan`.

A second push waits for the running deployment, since stopping one halfway can leave it partly applied. A manual run of the workflow deploys the branch it is started from.

## Stages

`just environment=staging deploy` creates a separate copy of the site on a `workers.dev` URL, and `just environment=staging destroy` deletes it. The stack adopts nothing, so a deployment fails when a resource name is already taken.

Production's Worker is protected: a plan that would replace or delete it fails before anything changes. To do it on purpose, deploy without `protect` first.

## Credentials

- Set `ALCHEMY_PASSWORD`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_API_TOKEN` in the shell, in `.env` for production, or in `.env.<name>` for another stage. The token needs access to Workers Scripts and the zone's Workers routes.
- `ALCHEMY_PASSWORD` encrypts the secrets in the deployment state. Losing it loses them. The state is in the `denizen-state` Worker, which every project shares; see [0007](../decisions/0007-shared-state-store.md).
- The site has no secrets. Before adding one, follow the consequences in [0004](../decisions/0004-deploy-with-alchemy.md#consequences).

## Drift

The [Alchemy Drift workflow](../../.github/workflows/drift.yml) fails, and GitHub emails the owner, when a resource was changed outside Alchemy (exit code 2) or could not be checked (3). Read the printed plan, then undo the change by hand or run `just deploy --detect-drift`, since a plain `just deploy` does not notice it. Passing `--yes` or `--repair` to `just drift` changes production.

## Response Headers

[`public/_headers`](../../public/_headers) sets the security headers and cache rules. The content security policy blocks Cloudflare features that inject scripts, such as Web Analytics and Rocket Loader, until it allows them. `form-action 'none'` blocks every form submission except in dialogs with `method="dialog"`.

Nothing is `immutable`, because no file name carries a hash and the modules import each other, so a cached copy could mismatch a newer one. Images are cached for a day, so an edited image can take that long to show.
