import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_SITE_URL, LOCALES, PLUGINS } from "../src/locales.mjs";
import { renderPage } from "../src/template.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");
const siteUrl = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

fs.copyFileSync(path.join(srcDir, "styles.css"), path.join(distDir, "styles.css"));
fs.copyFileSync(path.join(srcDir, "app.js"), path.join(distDir, "app.js"));
fs.cpSync(path.join(srcDir, "assets"), path.join(distDir, "assets"), { recursive: true });
fs.writeFileSync(path.join(distDir, ".nojekyll"), "");
fs.writeFileSync(path.join(distDir, "CNAME"), `${new URL(siteUrl).hostname}\n`, "utf8");

const today = new Date().toISOString().slice(0, 10);

for (const locale of LOCALES) {
  const tPath = path.join(srcDir, "i18n", `${locale.code}.json`);
  const t = JSON.parse(fs.readFileSync(tPath, "utf8"));
  const html = renderPage({ locale, t, siteUrl });
  const outDir = locale.pathPrefix ? path.join(distDir, locale.pathPrefix) : distDir;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

const sitemapUrls = LOCALES.map((loc) => {
  const locUrl = `${siteUrl}/${loc.pathPrefix}`;
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}/" />`,
    ...LOCALES.map(
      (alt) =>
        `    <xhtml:link rel="alternate" hreflang="${alt.langTag}" href="${siteUrl}/${alt.pathPrefix}" />`
    )
  ].join("\n");

  return `  <url>
    <loc>${locUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${loc.isDefault ? "1.0" : "0.9"}</priority>
${alternates}
  </url>`;
}).join("\n");

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls}
</urlset>
`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(distDir, "robots.txt"), robotsTxt, "utf8");

const llmsTxt = `# OpenCode Security Suite

Three modular security plugins for OpenCode (https://opencode.ai/) Desktop and TUI, created by Bram van Oploo (Sudo Systems, The Netherlands).

## Plugins

${PLUGINS.map(
  (p) => `- ${p.pkg}
  - npm: ${p.links.npm}
  - GitHub: ${p.links.github}
  - Issues: ${p.links.issues}
  - Docs: ${p.links.docs}`
).join("\n")}

## Quick Install

\`\`\`bash
opencode plugin add @bramvanoploo/opencode-sandbox && opencode plugin add @bramvanoploo/opencode-mcp-sandbox && opencode plugin add @bramvanoploo/opencode-leak-guard
\`\`\`

## Languages

${LOCALES.map((l) => `- ${l.nativeName} (${l.langTag}): ${siteUrl}/${l.pathPrefix}`).join("\n")}
`;
fs.writeFileSync(path.join(distDir, "llms.txt"), llmsTxt, "utf8");

const notFoundHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 — OpenCode Security Suite</title>
  <meta name="robots" content="noindex" />
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #121010; color: #f7f4f2; font-family: system-ui, sans-serif; text-align: center; padding: 2rem; }
    a { color: #30d158; font-weight: 600; text-decoration: none; }
  </style>
</head>
<body>
  <main>
    <h1>404</h1>
    <p>Page not found.</p>
    <p><a href="${siteUrl}/">Return to OpenCode Security Suite →</a></p>
  </main>
</body>
</html>
`;
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

console.log(`Built ${LOCALES.length} localized pages into ${distDir} (SITE_URL=${siteUrl})`);
