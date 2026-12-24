import { type ColoredProduct, getProductsColors } from "./database.js";
import { toCents } from "./utils.js";

export const maximumQuantity = 999;

export type CartItem = { id: number; color: string; size: string; quantity: number };

export function isSameItem(a: CartItem, b: CartItem) {
  return a.id === b.id && a.color === b.color && a.size === b.size;
}

function readItem(value: unknown): CartItem | undefined {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    !("quantity" in value) ||
    !("color" in value) ||
    typeof value.color !== "string" ||
    !value.color ||
    !("size" in value) ||
    typeof value.size !== "string" ||
    !value.size
  )
    return;
  if (
    (typeof value.id !== "string" && typeof value.id !== "number") ||
    (typeof value.quantity !== "string" && typeof value.quantity !== "number")
  )
    return;
  const id = Number(value.id);
  const quantity = Number(value.quantity);
  if (!Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(quantity) || quantity <= 0) return;
  return { id, color: value.color, size: value.size, quantity: Math.min(quantity, maximumQuantity) };
}

/** Reads saved items, leaving out malformed ones and merging duplicates. */
export function parseCart(text: string): CartItem[] {
  try {
    const data: unknown = JSON.parse(text);
    if (!Array.isArray(data)) return [];
    const cart: CartItem[] = [];
    for (const value of data as unknown[]) {
      const item = readItem(value);
      if (!item) continue;
      const existing = cart.find((entry) => isSameItem(entry, item));
      if (existing) existing.quantity = Math.min(existing.quantity + item.quantity, maximumQuantity);
      else cart.push(item);
    }
    return cart;
  } catch {
    return [];
  }
}

export function getCart(): CartItem[] {
  try {
    return parseCart(localStorage.getItem("cart") ?? "[]");
  } catch {
    return [];
  }
}

export function setCart(cart: CartItem[]) {
  try {
    localStorage.setItem("cart", JSON.stringify(cart));
  } catch {
    throw new Error("Your browser could not save the cart. Allow site storage and try again.");
  }
}

export function clearCart() {
  localStorage.removeItem("cart");
}

export function getQuantityError(quantity: number) {
  if (Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= maximumQuantity) return "";
  return `Enter a whole number from 1 to ${maximumQuantity}.`;
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function pushCart(item: CartItem) {
  const message = getQuantityError(item.quantity);
  if (message) throw new Error(message);
  if (!readItem(item)) throw new Error("Choose a color and size.");
  const cart = getCart();
  const existing = cart.find((entry) => isSameItem(entry, item));
  if ((existing?.quantity ?? 0) + item.quantity > maximumQuantity)
    throw new Error(`Your cart can hold up to ${maximumQuantity} of each item.`);
  if (existing) existing.quantity += item.quantity;
  else cart.push(item);
  setCart(cart);
}

export function popCart(item: CartItem) {
  setCart(getCart().filter((entry) => !isSameItem(entry, item)));
}

export type CartLine = ReturnType<typeof priceCart>["lines"][number];

/** Prices the available items in whole cents. Prices include the 9% tax, so the subtotal and tax always add up to the total. */
export function priceCart(cart: CartItem[], products: ColoredProduct[]) {
  const lines = cart.flatMap((item) => {
    const product = products.find((product) => product.id === item.id && product.colorName === item.color);
    return product ? [{ item, product, price: toCents(product.price) * item.quantity }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.price, 0);
  const subtotal = Math.round(total / 1.09);
  return { lines, subtotal, tax: total - subtotal, total };
}

export async function getPricedCart() {
  const products = await getProductsColors();
  return priceCart(getCart(), products);
}
