/** Order numbers always have six digits, including leading zeros. */
export function createOrderNumber() {
  return String(Math.floor(Math.random() * 10 ** 6)).padStart(6, "0");
}

export function saveReceipt(receipt: URLSearchParams) {
  sessionStorage.setItem("mandrips.receipt", receipt.toString());
}

/**
 * Receipts live in session storage. Links from before that carried the receipt in the query, and still open: the
 * receipt moves into session storage, so the name and email do not stay in the address or the browser history.
 */
export function readReceipt() {
  const query = new URLSearchParams(location.search);
  const hasOrderNumber = (params: URLSearchParams) => Boolean(params.get("orderNumber")?.trim());
  try {
    if (hasOrderNumber(query)) {
      saveReceipt(query);
      history.replaceState(null, "", location.pathname);
      return query;
    }
    const receipt = new URLSearchParams(sessionStorage.getItem("mandrips.receipt") ?? "");
    return hasOrderNumber(receipt) ? receipt : undefined;
  } catch {
    return hasOrderNumber(query) ? query : undefined;
  }
}
