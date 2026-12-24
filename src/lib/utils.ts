export function element<E extends HTMLElement = HTMLElement>(selector: string): E {
  const node = document.querySelector<E>(selector);
  if (!node) throw new Error(`Missing page element: ${selector}`);
  return node;
}

export function create<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export function toCents(price: number) {
  return Math.round(price * 100);
}

export function formatCents(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function setSearchParams(params: Record<string, string>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  window.history.replaceState(null, "", url.toString());
}
