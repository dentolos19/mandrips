const site = "https://mandrips.dennise.me";
/** Pages that search engines may list, by file. `public/sitemap.xml` lists them too. */
const publicPages: Record<string, string> = { "index.html": "/", "products.html": "/products", "size.html": "/size" };

/** Adds the tags that search results, link previews, and browser tabs use, from the page's own title and description. */
export function addSharedHead(file: string, html: string) {
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1];
  if (!title || !description) throw new Error(`${file} needs a title and a description.`);

  const path = publicPages[file];
  const tags = [
    // Holds sizes up to 48 px, but saying 32 keeps Chrome from picking it over the SVG.
    `<link rel="icon" href="/favicon.ico" sizes="32x32" />`,
    `<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />`,
    `<link rel="icon" type="image/svg+xml" href="/icon.svg" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `<link rel="manifest" href="/site.webmanifest" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Mandrips" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${site}/preview.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Mandrips: It fits. It drips." />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (path)
    tags.push(
      `<link rel="canonical" href="${site}${path}" />`,
      `<meta property="og:url" content="${site}${path}" />`,
      `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    );
  // The product page adds its own canonical link once it knows the product.
  else if (file !== "product.html") tags.push(`<meta name="robots" content="noindex" />`);
  if (path === "/")
    tags.push(
      `<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Mandrips",
        description,
        url: `${site}/`,
      })}</script>`,
    );
  return html.replace("</head>", `  ${tags.join("\n    ")}\n  </head>`);
}
