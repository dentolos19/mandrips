import { getCartCount } from "../lib/cart.js";
import { create } from "../lib/utils.js";

const links = [
  {
    title: "Home",
    href: "/",
  },
  {
    title: "Products",
    href: "/products.html",
  },
];

/** Cloudflare serves `/products.html` at `/products`, so both spellings name the same page. */
export function isCurrentPage(href: string, pathname: string) {
  const normalize = (path: string) => path.replace(/\.html$/, "").replace(/\/index$/, "/");
  return normalize(href) === normalize(pathname);
}

function buildNavigationLink(title: string, href: string, ...children: Node[]) {
  const e_link = create("a", { className: "link", href }, title, ...children);
  if (isCurrentPage(href, location.pathname)) e_link.setAttribute("aria-current", "page");
  return e_link;
}

/** Shows how many items the cart holds. Call it after changing the cart. */
export function refreshCartCount() {
  const e_count = document.querySelector<HTMLElement>("#cartCount");
  if (!e_count) return;
  const count = getCartCount();
  const isChanged = !e_count.hidden && Number.parseInt(e_count.textContent) !== count;
  e_count.hidden = count === 0;
  e_count.replaceChildren(
    String(count),
    create("span", { className: "visually-hidden" }, count === 1 ? " item" : " items"),
  );
  if (isChanged && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    e_count.animate({ transform: ["scale(1.3)", "scale(1)"] }, { duration: 200, easing: "ease-out" });
}

export function build() {
  const e_title = create(
    "a",
    { className: "title", href: "/" },
    create("img", { alt: "", className: "mark", src: "/assets/logo.svg" }),
    "Mandrips",
  );

  const e_links = create(
    "div",
    { className: "links", id: "navigationLinks" },
    ...links.map((link) => buildNavigationLink(link.title, link.href)),
  );

  const e_toggle = create(
    "button",
    { className: "toggle", type: "button" },
    create("span", { className: "icon bars" }),
  );
  e_toggle.setAttribute("aria-controls", e_links.id);
  e_toggle.setAttribute("aria-expanded", "false");
  e_toggle.setAttribute("aria-label", "Toggle Navigation");
  const toggle = (open: boolean) => {
    e_links.classList.toggle("active", open);
    e_toggle.setAttribute("aria-expanded", String(open));
  };
  // The menu opens below the bar but comes before the button in the page, so opening it moves the focus into it.
  e_toggle.addEventListener("click", () => {
    toggle(!e_links.classList.contains("active"));
    if (e_links.classList.contains("active")) e_links.querySelector("a")?.focus();
  });
  e_links.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !e_links.classList.contains("active")) return;
    toggle(false);
    e_toggle.focus();
  });

  // The cart stays outside the collapsible links, so it is always one tap away.
  const e_cart = buildNavigationLink(
    "Cart",
    "/cart.html",
    create("span", { className: "count", hidden: true, id: "cartCount" }),
  );

  return create("nav", {}, e_title, e_links, e_cart, e_toggle);
}
