import { showDialog } from "./components/dialog.js";
import { build as buildNavigation, refreshCartCount } from "./components/navigation.js";
import { element } from "./lib/utils.js";

element("head").insertAdjacentHTML(
  "beforeend",
  `
<link rel="apple-touch-icon" sizes="180x180" href="/assets/metadata/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/metadata/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/metadata/favicon-16x16.png">
<link rel="manifest" href="/assets/metadata/site.webmanifest">
  `,
);

element("nav").replaceWith(buildNavigation());
refreshCartCount();
// The cart can change in another tab, or before the browser restores this page as it was left.
window.addEventListener("storage", refreshCartCount);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshCartCount();
});
element("main").insertAdjacentHTML(
  "afterend",
  `<aside class="concept-notice" aria-label="Notice">Concept app. Not for use in real situations.</aside>`,
);

// Browsers that block site storage throw on access; the disclaimer then shows on every page.
function isDisclaimerAccepted() {
  try {
    return localStorage.getItem("disclaimerAccepted") === "true";
  } catch {
    return false;
  }
}

async function showDisclaimer() {
  const accepted = await showDialog({
    title: "Disclaimer",
    text: "This is a non-commercial project and is not affiliated with Uniqlo. The images and products displayed on this website are for demonstration purposes only. All rights reserved by the respective owners.",
    action: "I Understand",
  });
  if (!accepted) return;
  try {
    localStorage.setItem("disclaimerAccepted", "true");
  } catch {
    // The disclaimer shows again on the next page.
  }
}

if (!isDisclaimerAccepted()) showDisclaimer();
