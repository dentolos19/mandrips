# Product Specifications

## Purpose

Mandrips is a demonstration online clothing store with the tagline "It fits. It drips." It was built as an assignment for the Web Development module at Nanyang Polytechnic. It is non-commercial and not affiliated with Uniqlo; its product images and names are for demonstration only.

## Users

- **Shoppers**: Visitors who browse the catalog, add items to a cart, and complete a mock checkout.

## Core Features

- **Home**: A landing page with the tagline, a video that visitors can pause, and links to the catalog and to each product type.
- **Disclaimer**: A dialog on first visit explaining that the site is a non-commercial demonstration, remembered once accepted.
- **Catalog**: Lists products from [`src/database/products.json`](src/database/products.json), with each product shown once and links to its colors. Filters by type (shirts, polos, hoodies, sweaters, hats, and pants) and by price range apply as they change and stay in the address. The filters in use show above the products and can be removed one by one. No selected type means every type.
- **Product page**: Shows a product with selectable colors, sizes, and quantity, links back to the catalog and its type, and three more products, those of the same type first.
- **Size guide**: A product size guide page. The product page opens it in a dialog that marks the selected size.
- **Cart**: Stores items in the browser's local storage and shows the total. The navigation shows how many items it holds. Prices include 9% tax. An item's quantity is limited to 999. Products that left the catalog are pointed out and can be removed.
- **Checkout**: A form for name, email, address, and card details, next to the items and total. Placing the order clears the cart and generates an order number.
- **Order completion**: A receipt page showing the items ordered, customer, order number, date, payment type, and total. It says that nothing is charged or shipped. The receipt stays in the browser tab's session storage; older links that hold a receipt still open, and their details then leave the address.

## Scope

- Pages live in [`src/`](src/) and their scripts in [`src/code/`](src/code/).

### Out of Scope

- There is no backend, database, or user account; all state stays in the browser.
- Checkout does not process payments. Card details never leave the page: they are not sent, saved, or put on the receipt.
