import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { PUBLIC_ROUTES, renderSeoHtml } from "./seo-html.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const template = await fs.readFile(path.join(dist, "index.html"), "utf8");
await fs.writeFile(path.join(dist, "app-shell.html"), template);
const server = await createServer({
  root,
  mode: "production",
  ssr: {
    noExternal: ["react-router", "react-router-dom"],
    resolve: { conditions: ["module", "import"] },
  },
  server: { middlewareMode: true, watch: null },
  appType: "custom",
});

try {
  const { renderPage } = await server.ssrLoadModule("/scripts/prerender-entry.tsx");
  const texts = [];
  for (const route of PUBLIC_ROUTES) {
    const page = renderPage(route);
    const output = route === "/" ? dist : path.join(dist, route.slice(1));
    await fs.mkdir(output, { recursive: true });
    await fs.writeFile(path.join(output, "index.html"), renderSeoHtml(template, page));
    texts.push(`# ${page.title}\n\nURL: ${page.canonical}\n\n${page.description}\n\n${
      page.content.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<\/(?:p|h[1-6]|li|section|div|details)>/g, "\n")
        .replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'")
        .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/[ \t]+/g, " ").replace(/\n\s*\n/g, "\n\n").trim()
    }`);
    console.log(`Prerendered ${route}`);
  }
  await fs.writeFile(path.join(dist, "llms-full.txt"), texts.join("\n\n---\n\n") + "\n");
  // Existing static files take precedence over Vercel rewrites.
  await fs.unlink(path.join(dist, "sitemap.xml"));
} finally {
  await server.close();
}
