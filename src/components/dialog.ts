import { create } from "../lib/utils.js";

let count = 0;

/**
 * Shows a modal dialog and resolves to whether the visitor chose `action`. Escape and Cancel both decline. A dialog with
 * `cancel` confirms a deletion, so its action takes the danger color.
 */
export function showDialog({
  title,
  text = "",
  content = [create("p", {}, text)],
  action,
  cancel,
}: {
  title: string;
  text?: string;
  content?: Node[];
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
      ...content,
      create("div", { className: "actions" }, ...buttons),
    ),
  );
  dialog.setAttribute("aria-labelledby", id);
  document.body.append(dialog);
  dialog.showModal();
  // Opening focuses the button at the end, which would scroll long content past its start.
  dialog.scrollTop = 0;
  return new Promise<boolean>((resolve) => {
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "accept");
    });
  });
}
