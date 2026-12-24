import { buildError, buildLink, buildMessage } from "../components/message.js";
import { refreshCartCount } from "../components/navigation.js";
import { showSizeGuide } from "../components/size-guide.js";
import { getQuantityError, maximumQuantity, pushCart } from "../lib/cart.js";
import { getRelatedProducts, typeNames } from "../lib/catalog.js";
import { getProductColors, getProducts } from "../lib/database.js";
import { create, element, formatCents, setSearchParams, toCents } from "../lib/utils.js";

const sizes = [
  {
    id: "XS",
    name: "Extra Small",
  },
  {
    id: "S",
    name: "Small",
  },
  {
    id: "M",
    name: "Medium",
  },
  {
    id: "L",
    name: "Large",
  },
  {
    id: "XL",
    name: "Extra Large",
  },
  {
    id: "XXL",
    name: "Extra Extra Large",
  },
];

const searchParams = new URLSearchParams(location.search);
const id = searchParams.get("id");
const color = searchParams.get("color");
const size = searchParams.get("size");

const e_main = element("main");
const e_previews = element(".preview");
const e_form = element<HTMLFormElement>("form");
const e_name = element(".name");
const e_price = element(".price");
const e_description = element(".description");
const e_colors = element(".colors");
const e_sizes = element(".sizes");
const e_quantity = element<HTMLInputElement>("#quantity");
const e_decrease = element<HTMLButtonElement>("#decreaseButton");
const e_increase = element<HTMLButtonElement>("#increaseButton");
const e_guide = element<HTMLAnchorElement>(".guide");
const e_quantityError = element("#quantityError");
const e_status = element("#cartStatus");
const e_submit = element<HTMLButtonElement>("button[type=submit]");

async function loadMore(productId: number) {
  const products = getRelatedProducts(await getProducts(), productId, 3);
  element(".more ul").replaceChildren(
    ...products.map((product) =>
      create(
        "li",
        {},
        create(
          "a",
          { href: `/product.html?id=${product.id}` },
          create("img", { alt: "", src: product.colors[0]!.url }),
          create("span", { className: "title" }, product.name),
          create("span", { className: "amount" }, formatCents(toCents(product.price))),
        ),
      ),
    ),
  );
  element(".more").hidden = products.length === 0;
}

function buildOption(input: Partial<HTMLInputElement>, handleChange: () => void, ...children: Node[]) {
  const selector = create("input", { ...input, type: "radio" });
  selector.addEventListener("change", handleChange);
  return create("label", { className: "option" }, selector, ...children);
}

async function loadProduct() {
  const variants = await getProductColors(id);
  const [product] = variants;
  if (!product) {
    e_main.replaceChildren(
      buildMessage({
        title: "Product Not Found",
        text: "This product does not exist, or it is no longer sold.",
        actions: [buildLink("Shop Products", "/products.html")],
        heading: "h1",
      }),
    );
    return;
  }

  const selectedColor = variants.some((variant) => variant.colorName === color) ? color : product.colorName;
  const selectedSize = sizes.find((entry) => entry.id === size || entry.name === size)?.id ?? "M";
  document.title = `${product.name} | Mandrips`;
  element('meta[name="description"]').setAttribute("content", product.description);
  // Every color and size of a product is one page to a search engine.
  document.head.append(create("link", { rel: "canonical", href: `${location.origin}/product?id=${product.id}` }));
  const typeName = typeNames.get(product.type);
  if (typeName) element(".trail").append(buildLink(typeName, `/products.html?type=${product.type}`, ""));
  e_name.textContent = product.name;
  e_price.textContent = formatCents(toCents(product.price));
  e_description.textContent = product.description;

  let selectedPreview = () => {};
  for (const [index, { colorName, colorUrl }] of variants.entries()) {
    const preview = create("img", { src: colorUrl, alt: `${product.name} in ${colorName}` });
    // Scroll only the photos, so choosing a color never moves the page.
    const showPreview = (instant = false) =>
      e_previews.scrollTo({ left: index * e_previews.clientWidth, behavior: instant ? "instant" : "auto" });
    e_previews.append(preview);
    e_colors.append(
      buildOption(
        { checked: colorName === selectedColor, name: "color", value: colorName },
        () => {
          showPreview();
          setSearchParams({ color: colorName });
        },
        create("img", { alt: "", src: colorUrl }),
        create("span", {}, colorName),
      ),
    );
    if (colorName === selectedColor) selectedPreview = () => showPreview(true);
  }

  selectedPreview();

  for (const entry of sizes)
    e_sizes.append(
      buildOption(
        { checked: entry.id === selectedSize, name: "size", value: entry.name },
        () => setSearchParams({ size: entry.id }),
        create("abbr", { title: entry.name }, entry.id),
      ),
    );

  e_submit.disabled = false;
  e_submit.dataset.productId = String(product.id);
  await loadMore(product.id);
}

function showQuantityError(message: string) {
  e_quantityError.textContent = message;
  e_quantityError.hidden = !message;
  if (message) e_quantity.setAttribute("aria-invalid", "true");
  else e_quantity.removeAttribute("aria-invalid");
}

function refreshStepper() {
  e_decrease.disabled = e_quantity.valueAsNumber <= 1;
  e_increase.disabled = e_quantity.valueAsNumber >= maximumQuantity;
}

function stepQuantity(change: number) {
  const quantity = Math.trunc(e_quantity.valueAsNumber || 0) + change;
  e_quantity.valueAsNumber = Math.min(Math.max(quantity, 1), maximumQuantity);
  showQuantityError("");
  refreshStepper();
  // A button that reaches its limit turns off and would drop the focus.
  if (e_decrease.disabled && change < 0) e_increase.focus();
  if (e_increase.disabled && change > 0) e_decrease.focus();
}

async function handleGuide(event: MouseEvent) {
  // Leave opening a new tab or window to the browser.
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const selected = new FormData(e_form).get("size");
  try {
    await showSizeGuide(sizes.find((entry) => entry.name === selected)?.id ?? "");
  } catch {
    location.href = e_guide.href;
  }
}

function handleAdd(event: SubmitEvent) {
  event.preventDefault();
  const data = new FormData(e_form);
  const quantity = Number(data.get("quantity"));
  const message = getQuantityError(quantity);
  showQuantityError(message);
  e_status.replaceChildren();
  if (message) {
    e_quantity.focus();
    return;
  }
  try {
    pushCart({
      id: Number(e_submit.dataset.productId ?? id),
      color: String(data.get("color") ?? ""),
      size: String(data.get("size") ?? ""),
      quantity,
    });
    refreshCartCount();
    e_status.replaceChildren("Added to cart.", create("a", { className: "button", href: "/cart.html" }, "View Cart"));
  } catch (error) {
    e_status.replaceChildren(error instanceof Error ? error.message : "Your cart could not be updated.");
  }
}

e_form.noValidate = true;
e_form.addEventListener("submit", handleAdd);
e_decrease.addEventListener("click", () => stepQuantity(-1));
e_increase.addEventListener("click", () => stepQuantity(1));
e_quantity.addEventListener("input", refreshStepper);
e_guide.addEventListener("click", handleGuide);
refreshStepper();

loadProduct().catch(() => {
  e_main.replaceChildren(buildError("This product could not load.", () => location.reload(), "h1"));
});
