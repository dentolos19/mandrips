import { expect, test } from "bun:test";

import { isCurrentPage } from "#/components/navigation";

import catalog from "../public/database/products.json";

test("card inputs have no name, so a form submission cannot carry them", async () => {
  const inputs = (await Bun.file("src/pages/checkout.html").text()).match(/<input[^>]*>/g) ?? [];
  for (const id of ["cardNumber", "expiryDate", "cvv"]) {
    const input = inputs.find((input) => input.includes(`id="${id}"`));
    expect(input).toContain('autocomplete="off"');
    expect(input).not.toMatch(/\sname=/);
  }
});

test("checkout rejects blank text and malformed card details", async () => {
  const inputs = (await Bun.file("src/pages/checkout.html").text()).match(/<input[^>]*>/g) ?? [];
  const matches = (id: string, value: string) => {
    const pattern = inputs.find((input) => input.includes(`id="${id}"`))?.match(/pattern="([^"]*)"/)?.[1];
    if (!pattern) throw new Error(`Missing pattern: ${id}`);
    return new RegExp(`^(?:${pattern})$`, "v").test(value);
  };
  for (const id of ["firstName", "lastName", "addressLine1", "cityName"]) {
    expect(matches(id, "Alex")).toBe(true);
    expect(matches(id, "   ")).toBe(false);
  }
  for (const number of ["4242424242424", "4242 4242 4242 4242", "4242424242424242424"])
    expect(matches("cardNumber", number)).toBe(true);
  for (const number of ["             ", "4242 4242", "42424242424242424242", "4242  4242424242424"])
    expect(matches("cardNumber", number)).toBe(false);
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
    for (const color of product.colors) expect(await Bun.file(`public${color.url}`).exists()).toBe(true);
  }
});

test("the web manifest icons exist", async () => {
  const manifest: { icons: { src: string }[] } = await Bun.file("public/assets/metadata/site.webmanifest").json();
  for (const icon of manifest.icons) expect(await Bun.file(`public${icon.src}`).exists()).toBe(true);
});
