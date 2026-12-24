import { watch } from "node:fs";
import { cp, readdir, rm, stat } from "node:fs/promises";
import { basename, join } from "node:path";

import { addSharedHead } from "./head";

const folders = ["public", "src"];
const transpiler = new Bun.Transpiler({ loader: "ts", target: "browser" });

/**
 * Files in `public` keep their paths. Pages get the shared head and move to the root of the site, and every other source file goes under
 * `/code`, where the pages load it from.
 */
async function build() {
  await rm("dist", { recursive: true, force: true });
  await cp("public", "dist", { recursive: true, filter: (path) => !path.endsWith(".DS_Store") });
  for (const path of await readdir("src", { recursive: true })) {
    const source = Bun.file(join("src", path));
    if (path.endsWith(".html"))
      await Bun.write(join("dist", basename(path)), addSharedHead(basename(path), await source.text()));
    else if (path.endsWith(".css")) await Bun.write(join("dist/code", path), source);
    else if (path.endsWith(".ts"))
      await Bun.write(join("dist/code", path.replace(/\.ts$/, ".js")), transpiler.transformSync(await source.text()));
  }
}

const modified = (path: string) =>
  stat(path).then(
    ({ mtimeMs }) => mtimeMs,
    () => 0,
  );

// Alchemy runs the first build. With `--watch`, `just start` rebuilds `dist` on every change while `alchemy dev` serves
// it, so edited files show on the next request; a new file needs a restart. Copying a file also emits watch events on
// macOS, so only a changed modification time counts as an edit.
if (process.argv.includes("--watch")) {
  const mtimes = new Map<string, number>();
  let rebuilding = false;
  let pending = false;
  for (const folder of folders) {
    for (const name of await readdir(folder, { recursive: true })) {
      const path = join(folder, name);
      mtimes.set(path, await modified(path));
    }
    watch(folder, { recursive: true }, async (_event, name) => {
      if (!name) return;
      const path = join(folder, name);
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
  }
} else {
  await build();
}
