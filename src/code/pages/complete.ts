import { buildLink, buildMessage } from "../components/message.js";
import { element } from "../utils.js";

// Receipts live in session storage. Links from before that carried the receipt in the query, and still open.
function readReceipt() {
  const query = new URLSearchParams(location.search);
  if (query.has("orderNumber")) return query;
  try {
    const receipt = new URLSearchParams(sessionStorage.getItem("receipt") ?? "");
    return receipt.has("orderNumber") ? receipt : undefined;
  } catch {
    return undefined;
  }
}

const receipt = readReceipt();

if (receipt) {
  const read = (key: string) => receipt.get(key) || "Unknown";
  element("#name").textContent = [receipt.get("firstName"), receipt.get("lastName")].filter(Boolean).join(" ");
  element("#customerEmail").textContent = read("email");
  element("#customerCity").textContent = read("city");
  element("#orderDate").textContent = read("orderDate");
  element("#orderNumber").textContent = read("orderNumber");
  element("#paymentType").textContent = read("paymentType");
  element("#paymentTotal").textContent = read("paymentTotal");
  element("#receiptButton").addEventListener("click", () => print());
  element(".message").hidden = false;
} else {
  element("main").replaceChildren(
    buildMessage({
      title: "No Order Found",
      text: "Your receipt shows here after you place an order.",
      actions: [buildLink("Shop Products", "/products.html")],
      heading: "h1",
    }),
  );
}
