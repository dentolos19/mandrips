import { afterAll, beforeEach, expect, test } from "bun:test";

import {
  clearCart,
  getCart,
  getCartCount,
  getPricedCart,
  getQuantityError,
  maximumQuantity,
  parseCart,
  popCart,
  priceCart,
  pushCart,
  setCart,
} from "#/lib/cart";

const storage = new Map<string, string>();
const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
const previousFetch = globalThis.fetch;
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  },
});
globalThis.fetch = Object.assign(
  async () =>
    Response.json([
      {
        id: 1,
        type: "shirt",
        name: "Shirt",
        price: 10.9,
        description: "Demo",
        colors: [{ name: "Blue", url: "/blue.png" }],
      },
    ]),
  { preconnect: previousFetch.preconnect },
);
afterAll(() => {
  if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
  else Reflect.deleteProperty(globalThis, "localStorage");
  globalThis.fetch = previousFetch;
});
beforeEach(() => storage.clear());
const item = { id: 1, color: "Blue", size: "Medium", quantity: 2 };

test("malformed records cannot break the cart", () => {
  storage.set("mandrips.cart", "{");
  expect(getCart()).toEqual([]);
  storage.set(
    "mandrips.cart",
    JSON.stringify([
      item,
      { ...item, id: "1", quantity: "2" },
      null,
      { ...item, quantity: -1 },
      { ...item, quantity: "2garbage" },
    ]),
  );
  expect(getCart()).toEqual([item]);
  pushCart(item);
  expect(getCart()[0]?.quantity).toBe(4);
});

test("removed products stay removed when another product is updated", () => {
  const other = { ...item, size: "Large" };
  setCart([item, other]);
  popCart(item);
  pushCart(other);
  expect(getCart()).toEqual([{ ...other, quantity: 4 }]);
  clearCart();
  expect(getCart()).toEqual([]);
});

test("totals ignore stale products and invalid colors, rejecting invalid additions", async () => {
  setCart([item, { ...item, id: 99 }, { ...item, color: "Missing" }]);
  expect((await getPricedCart()).total).toBe(2180);
  expect(() => pushCart({ ...item, quantity: 0 })).toThrow();
  setCart([{ ...item, quantity: Number.MAX_SAFE_INTEGER }]);
  expect(() => pushCart(item)).toThrow();
});

test("duplicate and oversized saved items merge into one valid item", () => {
  storage.set("mandrips.cart", JSON.stringify([item, item]));
  expect(getCart()).toEqual([{ ...item, quantity: 4 }]);
  storage.set("mandrips.cart", JSON.stringify([{ ...item, quantity: 1e15 }]));
  expect(getCart()).toEqual([{ ...item, quantity: maximumQuantity }]);
});

test("the cart count adds up quantities", () => {
  expect(getCartCount()).toBe(0);
  setCart([item, { ...item, size: "Large", quantity: 3 }]);
  expect(getCartCount()).toBe(5);
});

test("quantities must be whole numbers within the limit", () => {
  expect([1, maximumQuantity].map(getQuantityError)).toEqual(["", ""]);
  for (const quantity of [0, -1, 1.5, maximumQuantity + 1, Number.NaN])
    expect(getQuantityError(quantity)).toBe("Enter a whole number from 1 to 999.");
  expect(() => pushCart({ ...item, quantity: 1.5 })).toThrow("Enter a whole number");
  expect(getCart()).toEqual([]);
});

test("saved carts that are not lists read as empty", () => {
  for (const value of ["null", "{}", "1", '"cart"', "[[]]", '[{"id":{}}]']) {
    storage.set("mandrips.cart", value);
    expect(getCart()).toEqual([]);
  }
});

test("a cart the browser refuses to save fails with a readable message", () => {
  const { setItem } = localStorage;
  localStorage.setItem = () => {
    throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
  };
  expect(() => pushCart(item)).toThrow("Your browser could not save the cart.");
  localStorage.setItem = setItem;
});

test("lines, subtotal, and tax add up to the total in whole cents", () => {
  const product = {
    id: 1,
    type: "shirt",
    name: "Shirt",
    description: "Demo",
    colorName: "Blue",
    colorUrl: "/blue.png",
  };
  for (const price of [4.9, 9.9, 14.9, 19.9, 29.9, 0.07, 1.1])
    for (let quantity = 1; quantity <= maximumQuantity; quantity++) {
      const { lines, subtotal, tax, total } = priceCart([{ ...item, quantity }], [{ ...product, price }]);
      expect(total).toBe(Number(price.toFixed(2).replace(".", "")) * quantity);
      expect(lines[0]?.price).toBe(total);
      expect(Number.isInteger(subtotal)).toBe(true);
      expect(subtotal + tax).toBe(total);
      expect(Math.abs(subtotal * 0.09 - tax)).toBeLessThanOrEqual(0.55);
    }
});

test("items saved on a receipt read back, and anything else reads as empty", () => {
  const item = { id: 1, color: "Black", size: "Medium", quantity: 2 };
  expect(parseCart(JSON.stringify([item, { id: 1 }]))).toEqual([item]);
  for (const text of ["", "{", "null", '{"id":1}']) expect(parseCart(text)).toEqual([]);
});
