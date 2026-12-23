import { watch } from "node:fs";
import { cp, mkdir, readdir, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";

const transpiler = new Bun.Transpiler({ loader: "ts", target: "browser" });

async function build() {
  await rm("dist", { recursive: true, force: true });
  await cp("src", "dist", { recursive: true, filter: (path) => !path.endsWith(".ts") && !path.endsWith(".DS_Store") });
  for (const path of await readdir("src/code", { recursive: true })) {
    if (!path.endsWith(".ts")) continue;
    const output = join("dist/code", path.replace(/\.ts$/, ".js"));
    await mkdir(dirname(output), { recursive: true });
    await Bun.write(output, transpiler.transformSync(await Bun.file(join("src/code", path)).text()));
  }
}

const modified = (path: string) =>
  stat(join("src", path)).then(
    ({ mtimeMs }) => mtimeMs,
    () => 0,
  );

// Alchemy runs the first build. With `--watch`, `just start` rebuilds `dist` on every change while `alchemy dev` serves
// it, so edited files show on the next request; a new file needs a restart. Copying `src` also emits watch events on
// macOS, so only a changed modification time counts as an edit.
if (process.argv.includes("--watch")) {
  const mtimes = new Map<string, number>();
  for (const path of await readdir("src", { recursive: true })) mtimes.set(path, await modified(path));
  let rebuilding = false;
  let pending = false;
  watch("src", { recursive: true }, async (_event, path) => {
    if (!path) return;
    const mtime = await modified(path);
    if (mtimes.get(path) === mtime) return;
    mtimes.set(path, mtime);
    pending = true;
    if (rebuilding) return;
    rebuilding = true;
    try {
      while (pending) {
        pending = false;
        await build();
        console.log("Rebuilt dist");
      }
    } catch (error) {
      console.error(error);
    } finally {
      rebuilding = false;
    }
  });
} else {
  await build();
}
