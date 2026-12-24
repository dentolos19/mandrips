import { showDialog } from "../components/dialog.js";
import { buildError, buildLink, buildMessage } from "../components/message.js";
import { refreshCartCount } from "../components/navigation.js";
import {
  type CartItem,
  type CartLine,
  clearCart,
  getCart,
  isSameItem,
  maximumQuantity,
  popCart,
  priceCart,
  setCart,
} from "../lib/cart.js";
import { getProductsColors } from "../lib/database.js";
import { create, element, formatCents } from "../lib/utils.js";

const e_items = element(".items");
const e_subtotal = element("#subtotal");
const e_tax = element("#tax");
const e_total = element("#total");
const e_heading = element(".heading");
const e_error = element("#cartError");
const e_checkoutButton = element<HTMLButtonElement>("#checkoutButton");
const e_purchaseButton = element<HTMLButtonElement>("#purchaseButton");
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
  const quantity = create(
    "span",
    { className: "quantity" },
    create("span", { className: "visually-hidden" }, "Quantity: "),
    String(item.quantity),
  );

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
      create("div", { className: "subtitle" }, `${product.colorName}, ${item.size}`),
    ),
    create(
      "div",
      { className: "actions" },
      create(
        "div",
        { className: "stepper" },
        buildAction(item, "minus", "Decrease Quantity", () => {
          if (item.quantity === 1) removeItem(item, product.name);
          else changeQuantity(item, -1);
        }),
        quantity,
        increment,
      ),
      buildAction(item, "trash", "Delete", () => removeItem(item, product.name)),
    ),
    create("div", { className: "price" }, formatCents(price)),
  );
}

function buildUnavailable(items: CartItem[]) {
  const button = create("button", { type: "button" }, "Remove Them");
  button.addEventListener("click", () => {
    updateCart(() => items.forEach(popCart));
    e_heading.focus();
  });
  return create(
    "div",
    { className: "unavailable" },
    create("p", {}, "Some products in your cart are unavailable, so the total leaves them out."),
    button,
  );
}

/** Saves a change to the cart, then shows it. The browser can refuse to save when site storage is full or blocked. */
function updateCart(change: () => void) {
  e_error.hidden = true;
  try {
    change();
  } catch (error) {
    e_error.textContent = error instanceof Error ? error.message : "Your cart could not be updated.";
    e_error.hidden = false;
  }
  refreshCart();
}

async function loadCart() {
  const products = await getProductsColors();
  const cart = getCart();
  const { lines, subtotal, tax, total } = priceCart(cart, products);
  e_subtotal.textContent = formatCents(subtotal);
  e_tax.textContent = formatCents(tax);
  e_total.textContent = formatCents(total);
  e_purchaseButton.disabled = lines.length === 0;
  e_purchaseButton.textContent = lines.length === 0 ? "Checkout" : `Checkout for ${formatCents(total)}`;
  e_checkoutButton.disabled = lines.length === 0;
  e_clearButton.disabled = cart.length === 0;
  refreshCartCount();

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

  // Rendering replaces the buttons, so give the focus back to the one in use, or to a nearby enabled button if it hit the limit.
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.action : undefined;
  const items = lines.map(buildItem);
  if (lines.length !== cart.length)
    items.unshift(buildUnavailable(cart.filter((item) => !lines.some((line) => isSameItem(line.item, item)))));
  e_items.replaceChildren(...items);
  if (focused) {
    const buttons = [...e_items.querySelectorAll("button")];
    const target = buttons.find((button) => button.dataset.action === focused && !button.disabled);
    const fallbackKey = focused.replace(/^plus\|/, "minus|");
    const fallback = buttons.find((button) => button.dataset.action === fallbackKey && !button.disabled);
    (target ?? fallback ?? e_heading).focus();
  }
}

function refreshCart() {
  loadCart()
    .catch(() => {
      e_items.replaceChildren(buildError("Your cart could not load.", refreshCart));
    })
    .finally(() => e_items.removeAttribute("aria-busy"));
}

function changeQuantity(item: CartItem, change: number) {
  updateCart(() => {
    const cart = getCart();
    const current = cart.find((entry) => isSameItem(entry, item));
    if (!current) return;
    current.quantity = Math.min(Math.max(current.quantity + change, 1), maximumQuantity);
    setCart(cart);
  });
}

async function removeItem(item: CartItem, name: string) {
  const confirmed = await showDialog({
    title: "Delete Item",
    text: `Delete ${name} from your cart?`,
    action: "Delete",
    cancel: "Cancel",
  });
  if (!confirmed) return;
  updateCart(() => popCart(item));
  // The button that opened the dialog is gone, so keep the focus on the page.
  e_heading.focus();
}

async function handleClear() {
  const confirmed = await showDialog({
    title: "Clear Cart",
    text: "Delete every item from your cart?",
    action: "Clear Cart",
    cancel: "Cancel",
  });
  if (!confirmed) return;
  updateCart(clearCart);
  e_heading.focus();
}

for (const button of [e_checkoutButton, e_purchaseButton])
  button.addEventListener("click", () => {
    location.href = "/checkout.html";
  });
e_clearButton.addEventListener("click", handleClear);
// The browser can restore this page as it was left, after an order already emptied the cart.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshCart();
});
// Another tab changed the cart.
window.addEventListener("storage", refreshCart);

refreshCart();
