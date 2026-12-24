import { expect, test } from "bun:test";
import { readdir, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

test("browser assets retain their URLs and every emitted module import resolves", async () => {
  const build = Bun.spawn(["bun", "scripts/build.ts"], { stdout: "pipe", stderr: "pipe" });
  expect(await build.exited).toBe(0);
  const paths = await readdir("dist", { recursive: true });
  expect(paths.some((path) => path.endsWith(".ts"))).toBe(false);
  for (const path of paths.filter((path) => path.endsWith(".html") || path.endsWith(".js"))) {
    const source = await Bun.file(join("dist", path)).text();
    const refs = path.endsWith(".html")
      ? source.matchAll(/src="(\/code\/[^"]+\.js)"/g)
      : source.matchAll(/from "(\.[^"]+)"/g);
    for (const match of refs) {
      const reference = match[1]!;
      const target = reference.startsWith("/") ? join("dist", reference) : resolve("dist", dirname(path), reference);
      expect(await Bun.file(target).exists()).toBe(true);
    }
  }
});

test("the build emits the 404 page and cache rules whose paths match real files", async () => {
  const build = Bun.spawn(["bun", "scripts/build.ts"], { stdout: "pipe", stderr: "pipe" });
  expect(await build.exited).toBe(0);
  expect(await Bun.file("dist/404.html").exists()).toBe(true);
  const headers = await Bun.file("dist/_headers").text();
  const paths = await readdir("dist", { recursive: true });
  for (const line of headers.split("\n")) {
    if (!line.startsWith("/")) continue;
    const prefix = line.trim().replace(/\*$/, "").slice(1);
    expect(paths.some((path) => path.startsWith(prefix) && path !== prefix.replace(/\/$/, ""))).toBe(true);
  }
});

test("the build leaves out macOS folder files, which list every file name", async () => {
  await Bun.write("public/assets/.DS_Store", "");
  try {
    const build = Bun.spawn(["bun", "scripts/build.ts"], { stdout: "pipe", stderr: "pipe" });
    expect(await build.exited).toBe(0);
    expect(await Bun.file("dist/assets/.DS_Store").exists()).toBe(false);
  } finally {
    await rm("public/assets/.DS_Store", { force: true });
  }
});

test("no published photo carries camera metadata", async () => {
  for await (const path of new Bun.Glob("public/assets/**/*.{jpg,jpeg}").scan())
    expect(Buffer.from(await Bun.file(path).arrayBuffer()).includes("Exif\0\0")).toBe(false);
});
