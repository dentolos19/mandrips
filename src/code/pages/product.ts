import { pushCart } from "../cart.js";
import { buildError, buildLink, buildMessage } from "../components/message.js";
import { getProductColors } from "../database.js";
import { create, element, formatCents, setSearchParams, toCents } from "../utils.js";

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
const e_quantityError = element("#quantityError");
const e_status = element("#cartStatus");
const e_submit = element<HTMLButtonElement>("button[type=submit]");

function buildOption(input: Partial<HTMLInputElement>, label: Partial<HTMLSpanElement>, handleChange: () => void) {
  const selector = create("input", { ...input, type: "radio" });
  selector.addEventListener("change", handleChange);
  return create("label", { className: "option" }, selector, create("span", label));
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
  e_name.textContent = product.name;
  e_price.textContent = formatCents(toCents(product.price));
  e_description.textContent = product.description;

  for (const { colorName, colorUrl } of variants) {
    const preview = create("img", { src: colorUrl, alt: `${product.name} — ${colorName}` });
    const showPreview = () => preview.scrollIntoView({ block: "nearest", inline: "nearest" });
    e_previews.append(preview);
    e_colors.append(
      buildOption(
        { checked: colorName === selectedColor, name: "color", value: colorName },
        { textContent: colorName },
        () => {
          showPreview();
          setSearchParams({ color: colorName });
        },
      ),
    );
    if (color && colorName === selectedColor) showPreview();
  }

  for (const entry of sizes)
    e_sizes.append(
      buildOption(
        { checked: entry.id === selectedSize, name: "size", value: entry.name },
        { textContent: entry.id, title: entry.name },
        () => setSearchParams({ size: entry.id }),
      ),
    );

  e_submit.disabled = false;
}

function handleAdd(event: SubmitEvent) {
  event.preventDefault();
  const data = new FormData(e_form);
  e_quantityError.hidden = true;
  e_quantity.removeAttribute("aria-invalid");
  e_status.replaceChildren();
  try {
    pushCart({
      id: Number(id),
      color: String(data.get("color") ?? ""),
      size: String(data.get("size") ?? ""),
      quantity: Number(data.get("quantity")),
    });
    e_status.replaceChildren("Added to cart. ", create("a", { href: "/cart.html" }, "View Cart"));
  } catch (error) {
    e_quantityError.textContent = error instanceof Error ? error.message : "Your cart could not be updated.";
    e_quantityError.hidden = false;
    e_quantity.setAttribute("aria-invalid", "true");
    e_quantity.focus();
  }
}

e_form.noValidate = true;
e_form.addEventListener("submit", handleAdd);

loadProduct().catch(() => {
  e_main.replaceChildren(buildError("This product could not load.", () => location.reload(), "h1"));
});
