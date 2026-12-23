import { buildError, buildMessage } from "../components/message.js";
import { type ColoredProduct, getProductsColors } from "../database.js";
import { create, element, formatCents, toCents } from "../utils.js";

const prices: Record<string, (price: number) => boolean> = {
  all: () => true,
  low: (price) => price < 10,
  mid: (price) => price >= 10 && price < 30,
  high: (price) => price >= 30,
};

const e_products = element(".products");
const e_filters = element<HTMLFormElement>(".filters");
const e_toggleButton = element("#toggleButton");
const e_closeButton = element("#closeButton");

function buildProduct(product: ColoredProduct) {
  return create(
    "a",
    {
      className: "product",
      href: `/product.html?${new URLSearchParams({ id: String(product.id), color: product.colorName })}`,
    },
    create("img", { src: product.colorUrl, alt: `${product.name} — ${product.colorName}` }),
    create("div", { className: "price" }, formatCents(toCents(product.price))),
  );
}

function buildEmpty() {
  const button = create("button", { className: "primary", type: "button" }, "Reset Filters");
  button.addEventListener("click", () => {
    e_filters.reset();
    refreshProducts();
  });
  return buildMessage({ title: "No Products Found", text: "No products match these filters.", actions: [button] });
}

async function loadProducts() {
  const products = await getProductsColors();
  const filters = new FormData(e_filters);
  const types = filters.getAll("type");
  const isPriceIncluded = prices[String(filters.get("price"))] ?? (() => true);
  const matches = products.filter((product) => types.includes(product.type) && isPriceIncluded(product.price));
  e_products.replaceChildren(...(matches.length > 0 ? matches.map(buildProduct) : [buildEmpty()]));
}

function refreshProducts() {
  loadProducts()
    .catch(() => {
      e_products.replaceChildren(buildError("The products could not load.", refreshProducts));
    })
    .finally(() => e_products.removeAttribute("aria-busy"));
}

function handleToggle() {
  e_toggleButton.setAttribute("aria-expanded", String(!e_filters.classList.toggle("hidden")));
}

e_filters.addEventListener("submit", (event) => {
  event.preventDefault();
  refreshProducts();
});
e_toggleButton.addEventListener("click", handleToggle);
e_closeButton.addEventListener("click", () => {
  handleToggle();
  e_toggleButton.focus();
});

refreshProducts();
