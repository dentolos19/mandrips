import { expect, test } from "bun:test";

import { isCurrentPage } from "#/code/components/navigation";
import catalog from "#/database/products.json";

test("card inputs have no name, so a form submission cannot carry them", async () => {
  const inputs = (await Bun.file("src/checkout.html").text()).match(/<input[^>]*>/g) ?? [];
  for (const id of ["cardNumber", "expiryDate", "cvv"]) {
    const input = inputs.find((input) => input.includes(`id="${id}"`));
    expect(input).toContain('autocomplete="off"');
    expect(input).not.toMatch(/\sname=/);
  }
});

test("navigation marks the current page with and without the HTML extension", () => {
  expect(isCurrentPage("/", "/")).toBe(true);
  expect(isCurrentPage("/", "/index.html")).toBe(true);
  expect(isCurrentPage("/products.html", "/products")).toBe(true);
  expect(isCurrentPage("/products.html", "/products.html")).toBe(true);
  expect(isCurrentPage("/products.html", "/product")).toBe(false);
  expect(isCurrentPage("/", "/cart")).toBe(false);
});

test("the catalog has unique products, whole-cent prices, and images that exist", async () => {
  expect(new Set(catalog.map((product) => product.id)).size).toBe(catalog.length);
  for (const product of catalog) {
    expect(product.price).toBe(Number(product.price.toFixed(2)));
    for (const color of product.colors) expect(await Bun.file(`src${color.url}`).exists()).toBe(true);
  }
});

test("the web manifest icons exist", async () => {
  const manifest: { icons: { src: string }[] } = await Bun.file("src/assets/metadata/site.webmanifest").json();
  for (const icon of manifest.icons) expect(await Bun.file(`src${icon.src}`).exists()).toBe(true);
});
