import { buildLine } from "../components/line.js";
import { buildError, buildLink, buildMessage } from "../components/message.js";
import { clearCart, getPricedCart } from "../lib/cart.js";
import { createOrderNumber, saveReceipt } from "../lib/receipt.js";
import { element, formatCents } from "../lib/utils.js";

const e_main = element("main");
const e_form = element<HTMLFormElement>("form");
const e_error = element("#orderError");
const e_lines = element(".lines");
const e_subtotal = element("#subtotal");
const e_tax = element("#tax");
const e_total = element("#total");
const e_submit = element<HTMLButtonElement>("button[type=submit]");
const e_summary = element(".summary");
const e_summaryToggle = element("#summaryToggle");
const inputs = [...e_form.querySelectorAll("input")];

function validate(input: HTMLInputElement) {
  const message = input.validity.valid ? "" : (input.dataset.error ?? "");
  const error = element(`#${input.id}Error`);
  error.textContent = message;
  error.hidden = !message;
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
  return !message;
}

function showEmpty() {
  e_main.replaceChildren(
    buildMessage({
      title: "Your Cart Is Empty",
      text: "Add a product to your cart before you check out.",
      actions: [buildLink("Shop Products", "/products.html")],
      heading: "h1",
    }),
  );
}

async function handleOrder(event: SubmitEvent) {
  event.preventDefault();
  e_error.hidden = true;
  const invalid = inputs.filter((input) => !validate(input));
  if (invalid[0]) {
    invalid[0].focus();
    return;
  }
  e_submit.disabled = true;
  try {
    const { lines, total } = await getPricedCart();
    if (total <= 0) {
      showEmpty();
      return;
    }
    // The card inputs have no `name`, so this never holds card details.
    const data = new FormData(e_form);
    const read = (name: string) => String(data.get(name) ?? "").trim();
    const receipt = new URLSearchParams({
      firstName: read("firstName"),
      lastName: read("lastName"),
      email: read("email"),
      city: read("cityName"),
      orderNumber: createOrderNumber(),
      orderDate: new Date().toLocaleDateString("en-SG"),
      paymentType: "Credit Card",
      paymentTotal: formatCents(total),
      items: JSON.stringify(lines.map((line) => line.item)),
    });
    saveReceipt(receipt);
    clearCart();
    e_form.reset();
    location.href = "/complete.html";
  } catch {
    e_error.textContent = "Your order could not be placed. Please try again.";
    e_error.hidden = false;
    e_submit.disabled = false;
  }
}

async function loadCheckout() {
  try {
    const { lines, subtotal, tax, total } = await getPricedCart();
    if (total <= 0) {
      showEmpty();
      return;
    }
    e_lines.replaceChildren(...lines.map(buildLine));
    e_lines.removeAttribute("aria-busy");
    e_subtotal.textContent = formatCents(subtotal);
    e_tax.textContent = formatCents(tax);
    e_total.textContent = formatCents(total);
    e_submit.textContent = `Place Order for ${formatCents(total)}`;
    e_submit.disabled = false;
  } catch {
    e_main.replaceChildren(buildError("Your cart could not load.", () => location.reload(), "h1"));
  }
}

e_summaryToggle.addEventListener("click", () => {
  const open = e_summary.classList.toggle("open");
  e_summaryToggle.setAttribute("aria-expanded", String(open));
  e_summaryToggle.textContent = open ? "Hide Items" : "Show Items";
});
e_form.noValidate = true;
e_form.addEventListener("submit", handleOrder);
for (const input of inputs) {
  // Point out a mistake when the visitor leaves the field, and clear it as soon as it is fixed.
  input.addEventListener("change", () => validate(input));
  input.addEventListener("input", () => {
    if (input.hasAttribute("aria-invalid")) validate(input);
  });
}
// Another tab changed the cart, so show what this order would hold now.
window.addEventListener("storage", loadCheckout);
// The browser can restore this page as it was left, after the order already emptied the cart.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) loadCheckout();
});

loadCheckout();
