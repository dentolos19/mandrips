# Product Specifications

## Purpose

Mandrips is a demonstration online clothing store with the tagline "It fits. It drips." It was built as an assignment for the Web Development module at Nanyang Polytechnic. It is non-commercial and not affiliated with Uniqlo; its product images and names are for demonstration only.

## Users

- **Shoppers**: Visitors who browse the catalog, add items to a cart, and complete a mock checkout.

## Core Features

- **Home**: A landing page with the tagline, a video that visitors can pause, and links to the catalog and to each product type.
- **Disclaimer**: A dialog on first visit explaining that the site is a non-commercial demonstration, remembered once accepted.
- **Catalog**: Shows each product once, with links to its colors. Filters by type and price range apply as they change, stay in the address, and can be removed one by one. No selected type means every type.
- **Product Page**: Shows a product with selectable colors, sizes, and quantity, links back to the catalog and its type, and three more products, those of the same type first.
- **Size Guide**: A page of measurements. The product page opens it in a dialog that marks the selected size.
- **Cart**: Keeps up to 999 of each item in the browser's local storage. Prices include 9% tax. Products that left the catalog are pointed out and can be removed.
- **Checkout**: A form for name, email, address, and card details, next to the items and total. Placing the order clears the cart and generates an order number.
- **Receipt**: Shows the order and says that nothing is charged or shipped. It stays in the browser tab's session storage. Older links that hold a receipt still open, and their details then leave the address.

## Scope

- There is no backend, database, or user account; all state stays in the browser.
- Checkout does not process payments. Card details never leave the page: they are not sent, saved, or put on the receipt.
