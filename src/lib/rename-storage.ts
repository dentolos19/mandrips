// Moves the cart to its new name. Delete this file and its import after January 25, 2027.
try {
  const cart = localStorage.getItem("cart");
  if (cart !== null && localStorage.getItem("mandrips.cart") === null) localStorage.setItem("mandrips.cart", cart);
  for (const key of ["cart", "disclaimerAccepted"]) localStorage.removeItem(key);
} catch {
  // A browser that blocks storage has nothing to move.
}
