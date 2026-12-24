import type { CartLine } from "../lib/cart.js";
import { create, formatCents } from "../lib/utils.js";

/** One item of an order, as checkout and the receipt list it. */
export function buildLine({ item, product, price }: CartLine) {
  return create(
    "li",
    { className: "line" },
    create("img", { alt: "", src: product.colorUrl }),
    create(
      "div",
      {},
      create("div", { className: "name" }, product.name),
      create("div", { className: "subtitle" }, `${product.colorName}, ${item.size}, Quantity\u00a0${item.quantity}`),
    ),
    create("div", { className: "price" }, formatCents(price)),
  );
}
