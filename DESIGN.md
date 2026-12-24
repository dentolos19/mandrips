# Design System

## Styling

- Styles are plain CSS. Every page loads [`common.css`](src/common.css), which imports the theme and shared components, plus its own stylesheet.
- Icons are SVG files drawn as masks by the `icon` class, so they take the text color.

## Tokens

[`theme.css`](src/theme.css) defines the tokens. Follow these rules when using them:

- **Primary Colors**: White text needs `--primary-200` or darker to stay readable. Headings, prices, and selected options use `--primary-300`.
- **Error Color**: `--error` is for invalid fields, their messages, and deletions.
- **Control Height**: `--control-height` is the smallest size of a control, and grows on touch screens.
- **Gutter**: `--gutter` is the space between content and the page edge. The logo, headings, and content share it.
- **Radius**: `--component-radius` is for controls and `--container-radius` for containers.

## Brand

- The logo keeps its own blue and purple gradient on a white or light gray background. Do not recolor it or place it on photos or dark backgrounds.
- The drips are the only decoration. They use flat primary colors, and appear only on the home page and above the current navigation link.

## Layout

- Pages start with a visible `h1` in the `heading` class, except Home, the product page, and centered messages.
- Below 576px, Home and Products collapse into a menu, while Cart and its item count stay visible.
- The home page opens with clothes from the catalog hanging from the drips. The cutouts in `public/assets/hero` come from the product photos.
- Actions that belong to a long page stay in reach: the product toolbar and open filters stick to the top, and below 768px Add to Cart and Checkout stick to the bottom.
- Below 960px, the order on the checkout page folds down to its total, so the form comes first.
- Animation, page transitions, and smooth scrolling stop when the visitor prefers reduced motion.
- Every page ends with a slim notice that the app is a concept, not for use in real situations. It is the last row of the page grid, so it never covers content.

## Components

- Empty, not-found, and error states use `buildMessage` and `buildError` from [`message.ts`](src/components/message.ts). Errors always offer Try Again.
- Pages ship their loading skeletons in the HTML, and the script replaces them.
- Destructive actions confirm through `showDialog` from [`dialog.ts`](src/components/dialog.ts), with a `danger` button. Do not use `alert` or `confirm`.
- Quiet actions, such as deleting an item or clearing the cart, have no border or fill until pointed at.
- Product tiles show a small photo of each color below the main photo, never on top of it. Pointing at a color previews it.
- Color options show the photo of that color with its name. Size options are text.
- Field errors show under the field in an `error` paragraph tied with `aria-describedby`.
