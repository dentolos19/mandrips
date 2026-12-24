import { expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

const headers = new Map(
  (await Bun.file("public/_headers").text())
    .split(/^(?=\/)/m)
    .filter((block) => block.startsWith("/"))
    .map((block) => {
      const [path = "", ...lines] = block.split("\n");
      const values = lines
        .filter((line) => line.startsWith("  "))
        .map((line) => {
          const separator = line.indexOf(":");
          return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()] as const;
        });
      return [path, Object.fromEntries(values)] as const;
    }),
);

test("every path carries the shared security headers", () => {
  const { "Content-Security-Policy": policy, ...rest } = headers.get("/*") ?? {};
  expect(rest).toEqual({
    "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Strict-Transport-Security": "max-age=31536000",
    "X-Content-Type-Options": "nosniff",
  });
  const directives = policy?.split("; ") ?? [];
  for (const directive of [
    "base-uri 'self'",
    "default-src 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
  ])
    expect(directives).toContain(directive);
});

test("pages hold nothing the content security policy would block", async () => {
  const paths = await readdir("src", { recursive: true });
  for (const path of paths.filter((path) => path.endsWith(".html"))) {
    const source = await Bun.file(join("src", path)).text();
    expect(source).not.toMatch(/\sstyle=|\son[a-z]+=|<style|<script(?![^>]*\ssrc="\/)/);
    expect(source).not.toMatch(/<(?:link|script|img)[^>]*(?:href|src)="(?!\/)/);
  }
  for (const path of paths.filter((path) => path.endsWith(".css")))
    expect(await Bun.file(join("src", path)).text()).not.toMatch(/https?:\/\//);
});
