import { create } from "../lib/utils.js";

type Message = { title: string; text: string; actions: HTMLElement[]; heading?: "h1" | "h2" };

export function buildMessage({ title, text, actions, heading = "h2" }: Message) {
  return create(
    "div",
    { className: "message" },
    create(heading, { className: "title" }, title),
    create("p", {}, text),
    create("div", { className: "actions" }, ...actions),
  );
}

export function buildError(text: string, retry: () => void, heading?: Message["heading"]) {
  const button = create("button", { className: "primary", type: "button" }, "Try Again");
  button.addEventListener("click", retry);
  const message = buildMessage({ title: "Something Went Wrong", text, actions: [button], heading });
  message.setAttribute("role", "alert");
  return message;
}

export function buildLink(text: string, href: string, className = "button primary") {
  return create("a", { className, href }, text);
}
