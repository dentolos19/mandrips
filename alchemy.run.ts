import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Secrets from "alchemy/Secrets";
import { Stack } from "alchemy/Stack";
import { passphraseEncryption } from "alchemy/State/PassphraseEncryption";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

const workerName = "mandrips";
const productionStage = "production";
const domain = "mandrips.dennise.me";

/**
 * Derives every resource name from `workerName`: the app Worker is `mandrips-app`. Every stage other than production
 * appends its own name, so `mandrips-app` becomes `mandrips-app-staging`. Names only allow lowercase letters, digits,
 * and hyphens, so `dev_dennise` becomes `dev-dennise`. The Worker deployed before Alchemy keeps the bare `mandrips`
 * name and is never adopted; see decision 0004.
 */
const names = Effect.gen(function* () {
  const { stage } = yield* Stack;
  const suffix = stage === productionStage ? "" : `-${stage.toLowerCase().replace(/[^a-z0-9-]+/g, "-")}`;
  return (resource?: string) => `${workerName}${resource ? `-${resource}` : ""}${suffix}`;
});

/** Only production is protected, so a test stage can still be destroyed. */
const protectProduction = Effect.gen(function* () {
  const { stage } = yield* Stack;
  return stage === productionStage;
});

export const App = Effect.gen(function* () {
  const { stage } = yield* Stack;
  const name = yield* names;
  const production = stage === productionStage;
  // An assets-only Worker: Alchemy runs the Bun build and uploads `dist`, and Cloudflare's asset layer serves every
  // request without any Worker code.
  return yield* Cloudflare.Website.StaticSite("App", {
    name: name("app"),
    command: "bun scripts/build.ts",
    outdir: "dist",
    compatibility: { date: "2026-10-01" },
    // A path without a matching file serves `404.html` with a 404. HTML handling keeps Cloudflare's default,
    // `auto-trailing-slash`, so `/products` serves `products.html`. Cache headers come from `src/_headers`.
    assets: { notFoundHandling: "404-page" },
    // Production is served only on its custom domain; other stages use their workers.dev URL.
    domain: production ? domain : undefined,
    workersDev: !production,
    dev: { port: 3000 },
    observability: {
      enabled: true,
      logs: { enabled: true, invocationLogs: true },
      traces: { enabled: true },
      issues: { enabled: true },
    },
  }).pipe(Alchemy.RemovalPolicy.protect(protectProduction));
});

export default Alchemy.Stack(
  "Mandrips",
  {
    providers: Cloudflare.providers(),
    // The site has no secrets, so the stack reads only the deployment credentials and `ALCHEMY_PASSWORD` from the
    // process environment, which `just` fills from `.env` when one exists. See decision 0004.
    secrets: Secrets.ProcessEnv(),
    // `alchemy dev` keeps its state on this machine; deployed stages share one store in Cloudflare, a Durable
    // Object Worker named after the app, with secrets in state encrypted by `ALCHEMY_PASSWORD`.
    state:
      process.env.ALCHEMY_DEV === "true"
        ? Alchemy.localState()
        : Cloudflare.state({ workerName: `${workerName}-state` }).pipe(
            Layer.provide(Layer.orDie(passphraseEncryption({ passphrase: Config.Redacted("ALCHEMY_PASSWORD") }))),
          ),
  },
  Effect.gen(function* () {
    const app = yield* App;
    return { url: app.url };
  }),
);
