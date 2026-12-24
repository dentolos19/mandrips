import type { Product } from "./database.js";

export const typeNames = new Map([
  ["shirt", "T-Shirts"],
  ["polo", "Polo Shirts"],
  ["hoodie", "Hoodies"],
  ["sweater", "Sweaters"],
  ["hat", "Hats"],
  ["pants", "Pants"],
]);

const prices = new Map<string, (price: number) => boolean>([
  ["low", (price) => price < 10],
  ["mid", (price) => price >= 10 && price < 30],
  ["high", (price) => price >= 30],
]);

/** Filters use the names and values of the filter form, so a form, a URL, and a link can all describe them. */
export function filterProducts(products: Product[], filters: FormData | URLSearchParams) {
  const types = filters.getAll("type");
  const isPriceIncluded = prices.get(String(filters.get("price"))) ?? (() => true);
  return products.filter(
    (product) => (types.length === 0 || types.includes(product.type)) && isPriceIncluded(product.price),
  );
}

/** Keeps only the filters that narrow the catalog. */
export function getActiveFilters(filters: FormData) {
  const active = new URLSearchParams();
  for (const type of filters.getAll("type")) active.append("type", String(type));
  const price = String(filters.get("price") ?? "all");
  if (price !== "all") active.set("price", price);
  return active;
}

/** Suggests other products, those of the same type first. */
export function getRelatedProducts(products: Product[], id: number, count: number) {
  const type = products.find((product) => product.id === id)?.type;
  const others = products.filter((product) => product.id !== id);
  return [
    ...others.filter((product) => product.type === type),
    ...others.filter((product) => product.type !== type),
  ].slice(0, count);
}
