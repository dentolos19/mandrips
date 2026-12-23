import { clearCart, getCartTotal } from "../cart.js";
import { buildError, buildLink, buildMessage } from "../components/message.js";
import { element, formatCents } from "../utils.js";

const e_main = element("main");
const e_form = element<HTMLFormElement>("form");
const e_error = element("#orderError");
const e_submit = element<HTMLButtonElement>("button[type=submit]");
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
    const total = await getCartTotal();
    if (total <= 0) {
      showEmpty();
      return;
    }
    // The card inputs have no `name`, so this never holds card details.
    const data = new FormData(e_form);
    const receipt = new URLSearchParams({
      firstName: String(data.get("firstName") ?? ""),
      lastName: String(data.get("lastName") ?? ""),
      email: String(data.get("email") ?? ""),
      city: String(data.get("cityName") ?? ""),
      orderNumber: String(Math.floor(Math.random() * 10 ** 6)),
      orderDate: new Date().toLocaleDateString("en-SG"),
      paymentType: "Credit Card",
      paymentTotal: formatCents(total),
    });
    sessionStorage.setItem("receipt", receipt.toString());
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
    if ((await getCartTotal()) <= 0) showEmpty();
  } catch {
    e_main.replaceChildren(buildError("Your cart could not load.", () => location.reload(), "h1"));
  }
}

e_form.noValidate = true;
e_form.addEventListener("submit", handleOrder);
for (const input of inputs)
  input.addEventListener("input", () => {
    if (input.hasAttribute("aria-invalid")) validate(input);
  });
// The browser can restore this page as it was left, after the order already emptied the cart.
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  e_submit.disabled = false;
  loadCheckout();
});

loadCheckout();
