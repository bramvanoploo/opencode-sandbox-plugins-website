import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOCALES, PLUGINS } from "../src/locales.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const i18nDir = path.join(rootDir, "src", "i18n");
const distDir = path.join(rootDir, "dist");

function collectKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...collectKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

function getAtPath(obj, dotPath) {
  return dotPath.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

const enJson = JSON.parse(fs.readFileSync(path.join(i18nDir, "en.json"), "utf8"));
const baseKeys = collectKeys(enJson);
const errors = [];

for (const locale of LOCALES) {
  const filePath = path.join(i18nDir, `${locale.code}.json`);
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing translation file: ${filePath}`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const keys = collectKeys(data);
  if (JSON.stringify(keys) !== JSON.stringify(baseKeys)) {
    const missing = baseKeys.filter((k) => !keys.includes(k));
    const extra = keys.filter((k) => !baseKeys.includes(k));
    errors.push(`Key mismatch in ${locale.code}.json (missing: ${missing.join(",")}; extra: ${extra.join(",")})`);
  }
  for (const key of baseKeys) {
    const val = getAtPath(data, key);
    if (typeof val === "string" && val.trim().length === 0) {
      errors.push(`Empty string at ${locale.code}.json:${key}`);
    } else if (Array.isArray(val) && (val.length === 0 || val.some((x) => typeof x !== "string" || !x.trim()))) {
      errors.push(`Invalid array at ${locale.code}.json:${key}`);
    }
  }
}

const requiredDistFiles = [
  "index.html",
  "404.html",
  "styles.css",
  "app.js",
  "sitemap.xml",
  "robots.txt",
  "llms.txt",
  ".nojekyll",
  "assets/favicon.svg",
  "assets/og-image.png",
  "assets/bram.jpg",
  ...PLUGINS.map((p) => p.screenshot)
];

for (const rel of requiredDistFiles) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing build artifact: dist/${rel}`);
  }
}

for (const locale of LOCALES) {
  const htmlPath = path.join(distDir, locale.pathPrefix, "index.html");
  if (!fs.existsSync(htmlPath)) {
    errors.push(`Missing page: ${htmlPath}`);
    continue;
  }
  const html = fs.readFileSync(htmlPath, "utf8");
  const requiredSnippets = [
    `<html lang="${locale.langTag}" dir="${locale.dir}">`,
    'rel="canonical"',
    'hreflang="x-default"',
    'property="og:image"',
    'application/ld+json',
    'https://opencode.ai/',
    'https://github.com/bramvanoploo',
    'https://sudo.systems',
    ...LOCALES.map((l) => `hreflang="${l.langTag}"`),
    ...PLUGINS.flatMap((p) => [p.links.npm, p.links.github, p.links.issues, p.links.docs])
  ];
  for (const snippet of requiredSnippets) {
    if (!html.includes(snippet)) {
      errors.push(`dist/${locale.pathPrefix}index.html missing required snippet: ${snippet}`);
    }
  }
}

if (errors.length > 0) {
  console.error("CHECK FAILED:\n" + errors.map((e) => ` - ${e}`).join("\n"));
  process.exit(1);
}

console.log(`Check passed: ${LOCALES.length} locales, ${baseKeys.length} i18n keys each, all dist artifacts & links verified.`);
