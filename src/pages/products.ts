import { buildError, buildMessage } from "../components/message.js";
import { filterProducts, getActiveFilters } from "../lib/catalog.js";
import { getProducts, type Product, type ProductColor } from "../lib/database.js";
import { create, element, formatCents, toCents } from "../lib/utils.js";

const e_products = element(".products");
const e_filters = element<HTMLFormElement>(".filters");
const e_count = element("#productCount");
const e_chips = element(".chips");
const e_toggleButton = element("#toggleButton");
const e_toggleLabel = element("#toggleLabel");
const e_resetButton = element("#resetButton");

function getProductUrl(product: Product, color: ProductColor) {
  return `/product.html?${new URLSearchParams({ id: String(product.id), color: color.name })}`;
}

function buildProduct(product: Product) {
  const [color] = product.colors as [ProductColor];
  // The text below names the product, so the image adds nothing for a screen reader.
  const e_image = create("img", { alt: "", className: "image", src: color.url });
  const e_link = create(
    "a",
    { className: "link", href: getProductUrl(product, color) },
    e_image,
    create("span", { className: "name" }, product.name),
    create("span", { className: "price" }, formatCents(toCents(product.price))),
  );
  if (product.colors.length === 1) return create("article", { className: "product" }, e_link);

  const e_colors = create("div", { className: "colors" });
  for (const color of product.colors) {
    const e_color = create(
      "a",
      { href: getProductUrl(product, color), title: color.name },
      create("img", { alt: `${product.name} in ${color.name}`, src: color.url }),
    );
    const preview = () => {
      e_image.src = color.url;
      e_link.href = e_color.href;
    };
    e_color.addEventListener("pointerenter", preview);
    e_color.addEventListener("focus", preview);
    e_colors.append(e_color);
  }
  return create("article", { className: "product" }, e_link, e_colors);
}

function buildEmpty() {
  const button = create("button", { className: "primary", type: "button" }, "Reset Filters");
  button.addEventListener("click", () => {
    resetFilters();
    e_toggleButton.focus();
  });
  return buildMessage({ title: "No Products Found", text: "No products match these filters.", actions: [button] });
}

/** Lists the filters in use, so a visitor who follows a type link sees why the catalog is short, and can undo it. */
function refreshChips() {
  const inputs = [...e_filters.querySelectorAll("input")].filter((input) => input.checked && input.value !== "all");
  e_chips.hidden = inputs.length === 0;
  e_chips.replaceChildren(
    ...inputs.map((input, index) => {
      const name = input.labels?.[0]?.textContent.trim() ?? input.value;
      const button = create("button", { type: "button" }, name, create("span", { className: "icon xmark" }));
      button.setAttribute("aria-label", `Remove Filter: ${name}`);
      button.addEventListener("click", () => {
        if (input.type === "radio") element<HTMLInputElement>("input[name=price][value=all]").checked = true;
        else input.checked = false;
        refreshProducts();
        // The button is gone, so move the focus to the filter that took its place.
        const buttons = e_chips.querySelectorAll("button");
        (buttons[Math.min(index, buttons.length - 1)] ?? e_toggleButton).focus();
      });
      return create("li", {}, button);
    }),
  );
}

async function loadProducts() {
  const products = await getProducts();
  const filters = new FormData(e_filters);
  const matches = filterProducts(products, filters);
  const active = getActiveFilters(filters);
  e_toggleLabel.textContent = active.size > 0 ? `Filters (${active.size})` : "Filters";
  e_count.textContent = `${matches.length} ${matches.length === 1 ? "product" : "products"}`;
  e_products.replaceChildren(...(matches.length > 0 ? matches.map(buildProduct) : [buildEmpty()]));
  // The address holds the filters, so they survive a reload or a return from a product.
  history.replaceState(null, "", active.size > 0 ? `?${active}` : location.pathname);
}

function refreshProducts() {
  refreshChips();
  loadProducts()
    .catch(() => {
      e_count.textContent = "";
      e_products.replaceChildren(buildError("The products could not load.", refreshProducts));
    })
    .finally(() => e_products.removeAttribute("aria-busy"));
}

function resetFilters() {
  e_filters.reset();
  refreshProducts();
}

/** Applies the filters in the address. Values the form does not know leave it on its defaults. */
function readFilters() {
  const params = new URLSearchParams(location.search);
  e_filters.reset();
  for (const input of e_filters.querySelectorAll("input"))
    if (params.getAll(input.name).includes(input.value)) input.checked = true;
}

function handleToggle() {
  e_toggleButton.setAttribute("aria-expanded", String(!e_filters.classList.toggle("hidden")));
}

e_filters.addEventListener("change", refreshProducts);
e_filters.addEventListener("submit", (event) => {
  event.preventDefault();
  handleToggle();
  e_toggleButton.focus();
});
e_filters.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || e_filters.classList.contains("hidden")) return;
  handleToggle();
  e_toggleButton.focus();
});
e_resetButton.addEventListener("click", resetFilters);
e_toggleButton.addEventListener("click", handleToggle);

readFilters();
refreshProducts();
