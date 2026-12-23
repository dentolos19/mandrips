import { create } from "../utils.js";

const links = [
  {
    title: "Home",
    href: "/",
  },
  {
    title: "Products",
    href: "/products.html",
  },
  {
    title: "Cart",
    href: "/cart.html",
  },
];

/** Cloudflare serves `/products.html` at `/products`, so both spellings name the same page. */
export function isCurrentPage(href: string, pathname: string) {
  const normalize = (path: string) => path.replace(/\.html$/, "").replace(/\/index$/, "/");
  return normalize(href) === normalize(pathname);
}

export function build() {
  const e_title = create("div", { className: "title" }, create("a", { href: "/" }, "Mandrips"));

  const e_links = create("div", { className: "links", id: "navigationLinks" });
  for (const link of links) {
    const e_link = create("a", { href: link.href }, link.title);
    if (isCurrentPage(link.href, location.pathname)) e_link.setAttribute("aria-current", "page");
    e_links.append(e_link);
  }

  const e_toggle = create(
    "button",
    { className: "toggle", type: "button" },
    create("span", { className: "icon bars" }),
  );
  e_toggle.setAttribute("aria-controls", e_links.id);
  e_toggle.setAttribute("aria-expanded", "false");
  e_toggle.setAttribute("aria-label", "Toggle Navigation");
  e_toggle.addEventListener("click", () => {
    e_toggle.setAttribute("aria-expanded", String(e_links.classList.toggle("active")));
  });

  return create("nav", {}, e_title, e_toggle, e_links);
}
