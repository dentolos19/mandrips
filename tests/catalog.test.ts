import { expect, test } from "bun:test";

import { filterProducts, getActiveFilters, getRelatedProducts, typeNames } from "#/lib/catalog";

import catalog from "../public/database/products.json";

const count = (query: string) => filterProducts(catalog, new URLSearchParams(query)).length;

test("no filters show the whole catalog, and unknown prices filter nothing", () => {
  expect(count("")).toBe(catalog.length);
  expect(count("price=all")).toBe(catalog.length);
  expect(count("price=__proto__")).toBe(catalog.length);
});

test("types add up, prices narrow them, and an unknown type matches nothing", () => {
  const types = ["shirt", "polo", "hoodie", "sweater", "hat", "pants"];
  expect(types.reduce((sum, type) => sum + count(`type=${type}`), 0)).toBe(catalog.length);
  expect(count("type=hat&type=hoodie")).toBe(count("type=hat") + count("type=hoodie"));
  expect(filterProducts(catalog, new URLSearchParams("type=pants&price=low")).map(({ id }) => id)).toEqual([4]);
  expect(count("type=shoes")).toBe(0);
});

test("the price ranges cover every price exactly once", () => {
  for (const price of [0, 9.99, 10, 29.99, 30, 100]) {
    const product = { ...catalog[0]!, price };
    const ranges = ["low", "mid", "high"].filter(
      (range) => filterProducts([product], new URLSearchParams({ price: range })).length === 1,
    );
    expect(ranges).toHaveLength(1);
  }
});

test("only filters that narrow the catalog count as active", () => {
  const form = new FormData();
  form.set("price", "all");
  expect(getActiveFilters(form).toString()).toBe("");
  form.append("type", "hat");
  form.append("type", "polo");
  form.set("price", "low");
  expect(getActiveFilters(form).toString()).toBe("type=hat&type=polo&price=low");
});

test("the home page links every type, and each link finds products", async () => {
  const home = await Bun.file("src/pages/index.html").text();
  const types = [...home.matchAll(/href="\/products\.html\?type=([a-z]+)"/g)].map((match) => match[1]!);
  expect(types.toSorted()).toEqual([...new Set(catalog.map(({ type }) => type))].toSorted());
  for (const type of types) expect(count(`type=${type}`)).toBeGreaterThan(0);
});

test("related products leave out the product itself and put its type first", () => {
  const related = getRelatedProducts(catalog, 9, 3);
  expect(related).toHaveLength(3);
  expect(related[0]).toMatchObject({ id: 10, type: "polo" });
  for (const product of catalog)
    expect(getRelatedProducts(catalog, product.id, catalog.length).map(({ id }) => id)).not.toContain(product.id);
});

test("every product type has a name, and the filters and the home page use the same one", async () => {
  const filters = await Bun.file("src/pages/products.html").text();
  const home = await Bun.file("src/pages/index.html").text();
  for (const product of catalog) expect(typeNames.has(product.type)).toBe(true);
  for (const [type, name] of typeNames) {
    expect(filters).toMatch(new RegExp(`value="${type}" />\\s*<span>${name}</span>`));
    expect(home).toMatch(new RegExp(`\\?type=${type}">\\s*<img[^>]*>\\s*${name}\\s*</a>`));
  }
});
