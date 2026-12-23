import { buildLink, buildMessage } from "../components/message.js";
import { readReceipt } from "../receipt.js";
import { element } from "../utils.js";

const receipt = readReceipt();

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
