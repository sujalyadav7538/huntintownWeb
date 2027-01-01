import { LOCAL_ROUTES } from "./places.mjs";

export const PUBLIC_ROUTES = [
  "/", "/explore", "/helpers", "/how-it-works", "/become-a-helper", "/pricing",
  "/trust", "/safety", "/about", "/legal", "/help", "/contact", ...LOCAL_ROUTES,
];
export const DEFAULT_SITE_URL = "https://www.huntintown.com";
export const NOINDEX_PREFIXES = [
  "/dashboard", "/messaging", "/activity", "/responses", "/create-post",
  "/profile", "/login", "/notifications", "/response", "/feed",
];

export function isNoIndexPath(pathname) {
  return /^\/post\/[^/]+\/apply\/?$/.test(pathname) || NOINDEX_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function siteOrigin(value = DEFAULT_SITE_URL) {
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("VITE_SITE_URL must be a public HTTP(S) origin.");
  }
  return url.origin;
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

export function serializeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function renderSeoHtml(template, {
  title, description, canonical, image, content = "", noIndex = false, jsonLd, type = "website",
}) {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  const metadata = {
    description,
    robots: noIndex ? "noindex, nofollow" : "index, follow",
    "og:title": title,
    "og:description": description,
    "og:url": canonical,
    "og:type": type,
    "og:image": image,
    "og:image:alt": title,
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
    "twitter:image:alt": title,
  };
  for (const [key, value] of Object.entries(metadata)) {
    html = html.replace(
      new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*("\\s*/?>)`),
      (_, start, end) => `${start}${escapeHtml(value)}${end}`,
    );
  }
  html = html.replace(/(<link rel="canonical" href=")[^"]*(" ?\/?>)/,
    (_, start, end) => `${start}${escapeHtml(canonical)}${end}`);
  html = html.replace('<div id="root"></div>', `<div id="root">${content}</div>`);
  html = html.replace(/<noscript>\s*<h1>HuntInTown<\/h1>[\s\S]*?<\/noscript>/, "");
  if (jsonLd) {
    html = html.replace("</head>",
      `<script id="seo-page-jsonld" type="application/ld+json">${serializeJsonLd(jsonLd)}</script></head>`);
  }
  return html;
}

export function renderSitemap(origin, postIds = []) {
  const paths = [...PUBLIC_ROUTES, ...postIds.map((id) => `/post/${id}`)];
  if (paths.length > 50000) {
    throw new Error("Sitemap exceeds 50,000 URLs; split it into a sitemap index.");
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    paths.map((path) => `  <url><loc>${escapeHtml(origin + path)}</loc></url>`).join("\n")
  }\n</urlset>\n`;
}

export function isIndexablePost(post, now = Date.now()) {
  return ["live", "in_progress"].includes(post.status) &&
    Number.isFinite(Date.parse(post.expiresAt)) && Date.parse(post.expiresAt) > now;
}
