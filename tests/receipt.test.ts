import { afterAll, beforeEach, expect, test } from "bun:test";

import { createOrderNumber, readReceipt, saveReceipt } from "#/code/receipt";

const storage = new Map<string, string>();
let address = "";
const globals = {
  history: { replaceState: (_state: unknown, _title: string, url: string) => (address = url) },
  location: {
    pathname: "/complete",
    get search() {
      return address.slice(address.indexOf("?") + 1 || address.length);
    },
  },
  sessionStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  },
};
const previous = Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const);
for (const [key, value] of Object.entries(globals))
  Object.defineProperty(globalThis, key, { configurable: true, value, writable: true });
afterAll(() => {
  for (const [key, descriptor] of previous)
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
});
beforeEach(() => {
  storage.clear();
  address = "/complete";
});

test("order numbers keep their leading zeros", () => {
  const { random } = Math;
  Math.random = () => 0.000042;
  expect(createOrderNumber()).toBe("000042");
  Math.random = random;
  expect(createOrderNumber()).toMatch(/^\d{6}$/);
});

test("a saved receipt reads back, and a missing one is undefined", () => {
  expect(readReceipt()).toBeUndefined();
  saveReceipt(new URLSearchParams({ firstName: "Alex", orderNumber: "000042" }));
  expect(readReceipt()?.get("firstName")).toBe("Alex");
});

test("an old receipt link opens once, then leaves no personal details in the address", () => {
  address = "/complete?firstName=Alex&email=alex%40example.com&orderNumber=42";
  expect(readReceipt()?.get("email")).toBe("alex@example.com");
  expect(address).toBe("/complete");
  expect(readReceipt()?.get("orderNumber")).toBe("42");
});

test("blank order numbers do not count as a receipt", () => {
  address = "/complete?orderNumber=%20%20";
  expect(readReceipt()).toBeUndefined();
  expect(address).toBe("/complete?orderNumber=%20%20");
  saveReceipt(new URLSearchParams({ orderNumber: "   " }));
  expect(readReceipt()).toBeUndefined();
});
