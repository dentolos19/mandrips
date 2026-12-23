import {
  type CartItem,
  clearCart,
  getCart,
  isSameItem,
  maximumQuantity,
  popCart,
  priceCart,
  setCart,
} from "../cart.js";
import { showDialog } from "../components/dialog.js";
import { buildError, buildLink, buildMessage } from "../components/message.js";
import { getProductsColors } from "../database.js";
import { create, element, formatCents } from "../utils.js";

type CartLine = ReturnType<typeof priceCart>["lines"][number];

const e_items = element(".items");
const e_subtotal = element("#subtotal");
const e_estimatedTax = element("#estimatedTax");
const e_total = element("#total");
const e_checkoutButton = element<HTMLButtonElement>("#checkoutButton");
const e_clearButton = element<HTMLButtonElement>("#clearButton");

function buildAction(item: CartItem, icon: string, label: string, handle: () => void) {
  const button = create("button", { type: "button", title: label }, create("span", { className: `icon ${icon}` }));
  button.dataset.action = [icon, item.id, item.color, item.size].join("|");
  button.setAttribute("aria-label", label);
  button.addEventListener("click", handle);
  return button;
}

function buildItem({ item, product, price }: CartLine) {
  const increment = buildAction(item, "plus", "Increase Quantity", () => changeQuantity(item, 1));
  increment.disabled = item.quantity >= maximumQuantity;

  return create(
    "div",
    { className: "item" },
    create("img", { className: "image", src: product.colorUrl, alt: product.name }),
    create(
      "div",
      { className: "info" },
      create(
        "a",
        {
          className: "title",
          href: `/product.html?${new URLSearchParams({ id: String(item.id), color: product.colorName, size: item.size })}`,
        },
        product.name,
      ),
      create("div", { className: "subtitle" }, `${product.colorName} • ${item.size} • Quantity: ${item.quantity}`),
      create(
        "div",
        { className: "actions" },
        increment,
        buildAction(item, "minus", "Decrease Quantity", () => {
          if (item.quantity === 1) removeItem(item, product.name);
          else changeQuantity(item, -1);
        }),
        buildAction(item, "trash", "Delete", () => removeItem(item, product.name)),
      ),
    ),
    create("div", { className: "price" }, formatCents(price)),
  );
}

async function loadCart() {
  const products = await getProductsColors();
  const cart = getCart();
  const { lines, subtotal, tax, total } = priceCart(cart, products);
  e_subtotal.textContent = formatCents(subtotal);
  e_estimatedTax.textContent = formatCents(tax);
  e_total.textContent = formatCents(total);
  e_checkoutButton.disabled = lines.length === 0;
  e_clearButton.disabled = cart.length === 0;

  if (cart.length === 0) {
    e_items.replaceChildren(
      buildMessage({
        title: "Your Cart Is Empty",
        text: "Products you add show up here.",
        actions: [buildLink("Shop Products", "/products.html")],
      }),
    );
    return;
  }

  // Rendering replaces the buttons, so give the focus back to the one in use.
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.action : undefined;
  const items = lines.map(buildItem);
  if (lines.length !== cart.length)
    items.unshift(create("p", {}, "Some saved products are unavailable. Clear your cart to remove them."));
  e_items.replaceChildren(...items);
  if (focused) [...e_items.querySelectorAll("button")].find((button) => button.dataset.action === focused)?.focus();
}

function refreshCart() {
  loadCart()
    .catch(() => {
      e_items.replaceChildren(buildError("Your cart could not load.", refreshCart));
    })
    .finally(() => e_items.removeAttribute("aria-busy"));
}

function changeQuantity(item: CartItem, change: number) {
  const cart = getCart();
  const current = cart.find((entry) => isSameItem(entry, item));
  if (current) {
    current.quantity = Math.min(Math.max(current.quantity + change, 1), maximumQuantity);
    setCart(cart);
  }
  refreshCart();
}

async function removeItem(item: CartItem, name: string) {
  const confirmed = await showDialog({
    title: "Delete Item",
    text: `Delete ${name} from your cart?`,
    action: "Delete",
    cancel: "Cancel",
  });
  if (!confirmed) return;
  popCart(item);
  refreshCart();
}

async function handleClear() {
  const confirmed = await showDialog({
    title: "Clear Cart",
    text: "Delete every item from your cart?",
    action: "Clear Cart",
    cancel: "Cancel",
  });
  if (!confirmed) return;
  clearCart();
  refreshCart();
}

e_checkoutButton.addEventListener("click", () => {
  location.href = "/checkout.html";
});
e_clearButton.addEventListener("click", handleClear);
// The browser can restore this page as it was left, after an order already emptied the cart.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshCart();
});

refreshCart();
