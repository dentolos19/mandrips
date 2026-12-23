import { create } from "../utils.js";

let count = 0;

/**
 * Shows a modal dialog and resolves to whether the visitor chose `action`. Escape and Cancel both decline. A dialog with
 * `cancel` confirms a deletion, so its action takes the danger color.
 */
export function showDialog({
  title,
  text,
  action,
  cancel,
}: {
  title: string;
  text: string;
  action: string;
  cancel?: string;
}) {
  const id = `dialog-${++count}`;
  const accept = create(
    "button",
    { className: cancel ? "danger" : "primary", type: "submit", value: "accept" },
    action,
  );
  const buttons = cancel ? [create("button", { type: "submit", value: "" }, cancel), accept] : [accept];
  const dialog = create(
    "dialog",
    {},
    create(
      "form",
      { method: "dialog" },
      create("h2", { className: "title", id }, title),
      create("p", {}, text),
      create("div", { className: "actions" }, ...buttons),
    ),
  );
  dialog.setAttribute("aria-labelledby", id);
  document.body.append(dialog);
  dialog.showModal();
  return new Promise<boolean>((resolve) => {
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "accept");
    });
  });
}
