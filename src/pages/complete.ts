import { buildLine } from "../components/line.js";
import { buildLink, buildMessage } from "../components/message.js";
import { parseCart, priceCart } from "../lib/cart.js";
import { getProductsColors } from "../lib/database.js";
import { readReceipt } from "../lib/receipt.js";
import { element, formatCents } from "../lib/utils.js";

const receipt = readReceipt();

/** Lists what was ordered. Older receipts hold no items, and a price that changed since would contradict the total. */
async function loadItems(receipt: URLSearchParams) {
  const items = parseCart(receipt.get("items") ?? "[]");
  if (items.length === 0) return;
  const { lines, total } = priceCart(items, await getProductsColors());
  if (lines.length !== items.length || formatCents(total) !== receipt.get("paymentTotal")) return;
  element("#receiptItems .lines").replaceChildren(...lines.map(buildLine));
  element("#receiptItems").hidden = false;
}

if (receipt) {
  const read = (key: string) => receipt.get(key)?.trim() || "Unknown";
  const name = [receipt.get("firstName"), receipt.get("lastName")]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  element("#thanks").textContent = name ? `Thank you, ${name}!` : "Thank you!";
  element("#customerEmail").textContent = read("email");
  element("#customerCity").textContent = read("city");
  element("#orderDate").textContent = read("orderDate");
  element("#orderNumber").textContent = read("orderNumber");
  element("#paymentType").textContent = read("paymentType");
  element("#paymentTotal").textContent = read("paymentTotal");
  element("#receiptButton").addEventListener("click", () => print());
  // Waiting briefly for the items keeps the receipt from jumping. It still reads well without them, so a slow or failed
  // catalog never holds it back.
  await Promise.race([loadItems(receipt).catch(() => {}), new Promise((resolve) => setTimeout(resolve, 1000))]);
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
