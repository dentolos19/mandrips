import { create } from "../lib/utils.js";
import { showDialog } from "./dialog.js";

/** Shows the size guide page in a dialog, so the visitor keeps their place, and marks the row of the selected size. */
export async function showSizeGuide(selectedSize: string) {
  const response = await fetch("/size.html", { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error("The size guide could not load.");
  const guide = new DOMParser().parseFromString(await response.text(), "text/html");
  const table = guide.querySelector(".content table");
  const notes = guide.querySelector(".content ul");
  if (!table || !notes) throw new Error("The size guide is incomplete.");
  for (const row of table.querySelectorAll("tbody tr")) {
    const size = row.querySelector("th");
    if (size?.textContent.trim() !== selectedSize) continue;
    row.classList.add("selected");
    size.append(create("span", { className: "visually-hidden" }, " (Selected)"));
  }
  await showDialog({ title: "Size Guide", content: [table, notes], action: "Close" });
}
