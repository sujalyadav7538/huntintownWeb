import fs from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_SITE_URL, escapeHtml, isIndexablePost, isNoIndexPath,
  renderSeoHtml, renderSitemap, siteOrigin,
} from "../scripts/seo-html.mjs";

const POST_ID = /^[a-f\d]{24}$/i;

function isPrivateRoute(pathname) {
  return isNoIndexPath(pathname) && (
    /^\/[^/]+\/?$/.test(pathname) ||
    /^\/(?:profile|response)\/[^/]+\/?$/.test(pathname) ||
    /^\/post\/[^/]+\/apply\/?$/.test(pathname)
  );
}

async function publicApi(endpoint) {
  const base = process.env.VITE_API_URL?.trim();
  if (!base) throw new Error("VITE_API_URL is required for public post SEO.");
  const response = await fetch(new URL(endpoint, siteOrigin(base)), {
    signal: AbortSignal.timeout(15000),
    headers: { Accept: "application/json" },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Public API returned HTTP ${response.status}.`);
  const body = await response.json();
  if (body.success !== true) throw new Error("Public API did not return a successful response.");
  return body;
}

export async function sitemapPostIds(load = publicApi) {
  const ids = new Set();
  for (let page = 1; page <= 1000; page++) {
    const body = await load(`/api/posts?page=${page}&limit=50`);
    if (!body || !Array.isArray(body.posts) || typeof body.hasMore !== "boolean") {
      throw new Error("Public API returned an invalid post list.");
    }
    for (const post of body.posts) {
      const id = post._id ?? post.id;
      if (POST_ID.test(id) && isIndexablePost(post)) ids.add(id);
    }
    if (!body.hasMore) return [...ids];
    if (body.posts.length === 0) throw new Error("Public API returned an empty page with hasMore=true.");
  }
  throw new Error("Sitemap exceeds one file's pagination limit; split it into a sitemap index.");
}

const readableCategory = (value = "") =>
  value.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function postPage(post, origin, id) {
  if (typeof post.title !== "string" || typeof post.description !== "string") {
    throw new Error("Public API returned an invalid post.");
  }
  const canonical = `${origin}/post/${id}`;
  const imageUrl = post.images?.find((value) => typeof value === "string" && /^https?:\/\//i.test(value));
  const image = imageUrl || `${origin}/logo.png`;
  const description = post.description.replace(/\s+/g, " ").trim().slice(0, 160);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Demand",
    name: post.title,
    description: post.description,
    url: canonical,
    image,
    category: readableCategory(post.category),
    areaServed: post.address,
    availabilityStarts: post.createdAt,
    availabilityEnds: post.expiresAt,
  };
  return {
    title: `${post.title.slice(0, 47)} · HuntInTown`,
    description, canonical, image, jsonLd, type: "article",
    noIndex: !isIndexablePost(post),
    content: `<main class="theme-page-shell mx-auto max-w-3xl px-4 py-8">
      <a href="/explore">Browse requirements</a>
      <article><h1>${escapeHtml(post.title)}</h1>
      ${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(post.title)}" />` : ""}
      <p>${escapeHtml(post.description)}</p>
      ${[
        ["Category", readableCategory(post.category)], ["Location", post.address],
        ["Budget", /^\d+$/.test(post.budget ?? "") ? `₹${post.budget}` : post.budget],
        ["Timeline", post.timeline],
      ].map(([label, value]) =>
        value ? `<p>${label}: ${escapeHtml(value)}</p>` : "").join("")}
      <a href="/login">Sign in to offer help</a></article></main>`,
  };
}

export default async function handler(req, res) {
  try {
    const origin = siteOrigin(process.env.VITE_SITE_URL || DEFAULT_SITE_URL);
    const requested = new URL(req.url, origin);
    const pathname = requested.searchParams.get("path") || requested.pathname;
    if (pathname === "/sitemap.xml") {
      const xml = renderSitemap(origin, await sitemapPostIds());
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
      return res.status(200).send(xml);
    }
    const template = await fs.readFile(path.join(process.cwd(), "dist", "app-shell.html"), "utf8");
    const match = /^\/post\/([a-f\d]{24})\/?$/i.exec(pathname);
    let page;
    let status = 200;
    if (match) {
      const body = await publicApi(`/api/posts/${match[1]}`);
      if (body) {
        page = postPage(body.post, origin, match[1]);
      } else {
        status = 404;
      }
    } else if (!isPrivateRoute(pathname) && !/^\/explore\/[a-f\d]{24}\/?$/i.test(pathname)) {
      status = 404;
    }
    page ??= {
      title: status === 404 ? "Page Not Found · HuntInTown" : "HuntInTown",
      description: status === 404 ? "This page could not be found." : "Sign in to access your HuntInTown account.",
      canonical: origin + pathname,
      image: `${origin}/logo.png`,
      noIndex: true,
      content: status === 404
        ? '<main><h1>Page not found</h1><a href="/explore">Browse requirements</a></main>'
        : "",
    };
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", page.noIndex ? "noindex, nofollow" : "index, follow");
    res.setHeader("Cache-Control", match && status === 200
      ? "public, s-maxage=60, stale-while-revalidate=120" : "no-store");
    return res.status(status).send(renderSeoHtml(template, page));
  } catch (error) {
    console.error("[seo] Public page rendering failed", error);
    res.setHeader("X-Robots-Tag", "noindex");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Retry-After", "60");
    return res.status(503).send("Temporarily unable to load this page. Please try again.");
  }
}
