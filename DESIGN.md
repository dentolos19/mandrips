# Design System

## Framework

- Pages are static HTML in [`src/`](src/) with no UI framework or component library.
- Behavior comes from TypeScript modules in [`src/code/`](src/code/). [`main.ts`](src/code/main.ts) loads on every page, injects the navigation, and shows the disclaimer dialog.
- Icons are Font Awesome SVG files in [`src/assets/icons/`](src/assets/icons/), drawn as masks by the `icon` class so they take the text color.

## Styling

- Styles are plain CSS. Every page loads [`common.css`](src/code/common.css), which imports the theme and shared components, plus its own stylesheet in [`src/code/pages/`](src/code/pages/).

## Tokens

Tokens are defined in [`theme.css`](src/code/theme.css):

- **Primary colors**: `--primary-100` (`#00b4d8`), `--primary-200` (`#0077b6`), and `--primary-300` (`#03045e`). White text needs `--primary-200` or darker to stay readable. Headings, prices, and selected options use `--primary-300`.
- **Neutral colors**: `--neutral-100` to `--neutral-600`, grays from `rgb(250, 250, 250)` to `rgb(51, 51, 51)`.
- **Error colors**: `--error` (`#b3261e`), for invalid fields, their messages, and deletions, and `--error-dark` (`#7a1a14`) for its hover state.
- **Border**: `--border`, a 1px semi-transparent gray line.
- **Control height**: `--control-height`, the smallest size of a control: 40px, or 44px below 768px and on touch screens.
- **Gutter**: `--gutter`, the space between content and the page edge: 1.5rem, or 1rem below 768px. The logo, headings, and content share it.
- **Radius**: `--component-radius` (4px) for controls and `--container-radius` (8px) for containers.
- **Shadows**: `--low-shadow` and `--high-shadow`.
- **Font**: Inter from [`src/assets/fonts/`](src/assets/fonts/), covering Latin scripts and falling back to sans-serif.

## Brand

- The logo keeps its own blue and purple gradient on a white or light gray background. Do not recolor it or place it on photos or dark backgrounds.
- The drips are the only decoration. They use flat primary colors, and appear only on the home page and above the current navigation link.

## Layout

- The body is a full-height grid with the navigation bar on top and a scrollable `main` that fades in on load.
- The navigation links to Home, Products, and Cart, and marks the current page's link with `aria-current`. A small drip hangs above that link. Below 576px, Home and Products collapse into a menu, while Cart and its item count stay visible.
- Pages start with a visible `h1` in the `heading` class, except Home, the product page, and centered messages.
- The home page repeats the brand banner in [`banner.png`](banner.png): a large navy tagline on light gray, next to the video with five drips that run down once on load. The video always has a pause button.
- Actions that belong to a long page stay in reach: the product toolbar and open filters stick to the top, and below 768px Add to Cart and Checkout stick to the bottom.
- Animation, smooth scrolling, and the home video stop when the visitor prefers reduced motion.
- Below 960px, the order on the checkout page folds down to its total, so the form comes first.
- Every page ends with a slim notice that the app is a concept, not for use in real situations. It is the last row of the page grid, so it never covers content.

## Components

- Shared component styles live in [`src/code/components/`](src/code/components/): buttons, dialogs, icons, inputs, messages, navigation, order lines, skeletons, steppers, and tables.
- Buttons, and links with the `button` class, use the neutral background, border, component radius, and low shadow. The `primary` modifier uses the primary color, and `danger` the error color.
- Empty, not-found, and error states use `buildMessage` and `buildError` from [`message.ts`](src/code/components/message.ts). Errors always offer Try Again.
- Pages ship their loading skeletons in the HTML, and the script replaces them.
- Destructive actions confirm through `showDialog` from [`dialog.ts`](src/code/components/dialog.ts), with a `danger` button. Do not use `alert` or `confirm`.
- Product tiles show the name, price, and a small photo of each color below the main photo, never on top of it. Pointing at a color previews it.
- Active filters show as chips above the catalog. Each chip removes its filter.
- Quantities use the `stepper` class, on the product page and in the cart. Checkout and the receipt list items with `buildLine` from [`line.ts`](src/code/components/line.ts).
- Quiet actions, such as deleting an item or clearing the cart, have no border or fill until pointed at.
- Color options show the photo of that color with its name. Size options are text.
- Field errors show under the field in an `error` paragraph tied with `aria-describedby`.
