import { LOCALES, PLUGINS } from "./locales.mjs";

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildJsonLd(locale, t, siteUrl, canonicalUrl) {
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: t.nav.brand,
      url: canonicalUrl,
      inLanguage: locale.langTag,
      description: t.meta.description,
      author: { "@id": `${siteUrl}/#author` }
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#author`,
      name: "Bram van Oploo",
      jobTitle: "Senior Web Developer & Founder",
      worksFor: {
        "@type": "Organization",
        name: "Sudo Systems",
        url: "https://sudo.systems"
      },
      url: "https://sudo.systems",
      sameAs: ["https://github.com/bramvanoploo"],
      image: `${siteUrl}/assets/bram.jpg`
    },
    ...PLUGINS.map((plugin) => ({
      "@type": "SoftwareApplication",
      name: plugin.pkg,
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "SecurityPlugin",
      operatingSystem: "Linux, macOS, Windows",
      softwareVersion: "0.9.0",
      license: "https://opensource.org/licenses/MIT",
      description: `${t.plugins.items[plugin.id].tagline} ${t.plugins.items[plugin.id].bullets.join(". ")}.`,
      url: plugin.links.github,
      codeRepository: plugin.links.github,
      downloadUrl: plugin.links.npm,
      installUrl: plugin.links.npm,
      screenshot: `${siteUrl}/${plugin.screenshot}`,
      author: { "@id": `${siteUrl}/#author` }
    }))
  ];

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

function renderRootLangRedirectScript() {
  return `<script>
(function () {
  try {
    if (navigator.webdriver || /bot|crawl|spider|slurp|googlebot|bingbot|yandex|baidu|duckduckbot|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot/i.test(navigator.userAgent || "")) return;
    var saved = localStorage.getItem("ocsp_lang");
    if (saved) return;
    var supported = ["zh", "hi", "es", "fr", "ar", "bn", "pt", "nl"];
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || navigator.userLanguage || ""];
    for (var i = 0; i < prefs.length; i++) {
      var code = String(prefs[i] || "").toLowerCase().split("-")[0];
      if (code === "en") return;
      if (supported.indexOf(code) !== -1) {
        location.replace("./" + code + "/" + (location.search || "") + (location.hash || ""));
        return;
      }
    }
  } catch (e) {}
})();
</script>`;
}

function renderThemeInitScript() {
  return `<script>
(function () {
  try {
    var saved = localStorage.getItem("ocsp_theme");
    var theme = saved === "light" || saved === "dark" ? saved : "dark";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
</script>`;
}

function renderPluginIcon(id) {
  if (id === "sandbox") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.3" fill="currentColor"/></svg>`;
  }
  if (id === "mcpSandbox") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="6.5" rx="2"/><rect x="3" y="13.5" width="18" height="6.5" rx="2"/><circle cx="7" cy="7.25" r="1" fill="currentColor"/><circle cx="7" cy="16.75" r="1" fill="currentColor"/><path d="M11 7.25h6M11 16.75h6"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3.2v5.8c0 4.9-3.4 9.2-8 10.7C7.4 21.2 4 16.9 4 12V6.2L12 3z"/><path d="M9.5 12.2l1.8 1.8 3.5-3.8"/></svg>`;
}

export function renderPage({ locale, t, siteUrl }) {
  const rootRel = locale.isDefault ? "./" : "../";
  const canonicalUrl = `${siteUrl}/${locale.pathPrefix}`;
  const ogImageUrl = `${siteUrl}/assets/og-image.png`;
  const allInstallCmd =
    "opencode plugin add @bramvanoploo/opencode-sandbox && opencode plugin add @bramvanoploo/opencode-mcp-sandbox && opencode plugin add @bramvanoploo/opencode-leak-guard";

  const hreflangLinks = [
    `<link rel="alternate" hreflang="x-default" href="${esc(siteUrl)}/" />`,
    ...LOCALES.map(
      (loc) =>
        `<link rel="alternate" hreflang="${esc(loc.langTag)}" href="${esc(siteUrl)}/${loc.pathPrefix}" />`
    )
  ].join("\n  ");

  const alternateOgLocales = LOCALES.filter((loc) => loc.code !== locale.code)
    .map((loc) => `<meta property="og:locale:alternate" content="${esc(loc.ogLocale)}" />`)
    .join("\n  ");

  const langOptions = LOCALES.map((loc) => {
    const selected = loc.code === locale.code ? " selected" : "";
    const href = `${rootRel}${loc.pathPrefix}`;
    return `<option value="${esc(loc.code)}" data-href="${esc(href)}"${selected}>${esc(loc.nativeName)}</option>`;
  }).join("");

  const pluginCards = PLUGINS.map((plugin) => {
    const item = t.plugins.items[plugin.id];
    const bulletsHtml = item.bullets
      .map(
        (b) =>
          `<li><span class="bullet-dot" aria-hidden="true"></span><span>${esc(b)}</span></li>`
      )
      .join("");

    return `
      <article class="plugin-card plugin-${esc(plugin.accent)}" id="plugin-${esc(plugin.id)}">
        <div class="plugin-copy">
          <div class="plugin-role-badge">
            <span class="plugin-icon">${renderPluginIcon(plugin.id)}</span>
            <span>${esc(item.role)}</span>
          </div>
          <h3 class="plugin-name"><code>${esc(plugin.pkg)}</code></h3>
          <p class="plugin-tagline">${esc(item.tagline)}</p>
          <ul class="plugin-bullets">${bulletsHtml}</ul>

          <div class="code-strip" data-copy-wrap>
            <code class="code-cmd">${esc(plugin.installCmd)}</code>
            <button type="button" class="copy-btn" data-copy="${esc(plugin.installCmd)}" data-copied-label="${esc(t.hero.copied)}">
              <span>${esc(t.hero.copy)}</span>
            </button>
          </div>

          <div class="plugin-links" aria-label="${esc(plugin.name)} links">
            <a class="ext-link" href="${esc(plugin.links.npm)}" target="_blank" rel="noopener noreferrer">${esc(t.plugins.links.npm)} ↗</a>
            <a class="ext-link" href="${esc(plugin.links.github)}" target="_blank" rel="noopener noreferrer">${esc(t.plugins.links.github)} ↗</a>
            <a class="ext-link" href="${esc(plugin.links.issues)}" target="_blank" rel="noopener noreferrer">${esc(t.plugins.links.issues)} ↗</a>
            <a class="ext-link" href="${esc(plugin.links.docs)}" target="_blank" rel="noopener noreferrer">${esc(t.plugins.links.docs)} ↗</a>
          </div>
        </div>

        <figure class="plugin-visual">
          <button type="button" class="shot-trigger" data-lightbox-src="${esc(rootRel + plugin.screenshot)}" data-lightbox-alt="${esc(item.alt)}" aria-label="${esc(t.plugins.clickZoom)}">
            <img src="${esc(rootRel + plugin.screenshot)}" alt="${esc(item.alt)}" loading="lazy" decoding="async" />
            <span class="shot-zoom-pill">${esc(t.plugins.clickZoom)}</span>
          </button>
        </figure>
      </article>`;
  }).join("\n");

  const coveredItems = t.security.covered
    .map((line) => `<li><span class="mark-ok" aria-hidden="true">✓</span><span>${esc(line)}</span></li>`)
    .join("");

  const uncoveredItems = t.security.uncovered
    .map((line) => `<li><span class="mark-no" aria-hidden="true">✕</span><span>${esc(line)}</span></li>`)
    .join("");

  const footerLangLinks = LOCALES.map((loc) => {
    const active = loc.code === locale.code ? ' class="is-active"' : "";
    return `<a href="${esc(rootRel + loc.pathPrefix)}" hreflang="${esc(loc.langTag)}" data-set-lang="${esc(loc.code)}"${active}>${esc(loc.nativeName)}</a>`;
  }).join("");

  return `<!DOCTYPE html>
<html lang="${esc(locale.langTag)}" dir="${esc(locale.dir)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(t.meta.title)}</title>
  <meta name="description" content="${esc(t.meta.description)}" />
  <meta name="keywords" content="${esc(t.meta.keywords)}" />
  <meta name="author" content="Bram van Oploo" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <meta name="theme-color" content="#121010" />

  <link rel="canonical" href="${esc(canonicalUrl)}" />
  ${hreflangLinks}

  <link rel="icon" type="image/svg+xml" href="${esc(rootRel)}assets/favicon.svg" />
  <link rel="apple-touch-icon" href="${esc(rootRel)}assets/og-image.png" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${esc(t.nav.brand)}" />
  <meta property="og:title" content="${esc(t.meta.title)}" />
  <meta property="og:description" content="${esc(t.meta.description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${esc(ogImageUrl)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="${esc(locale.ogLocale)}" />
  ${alternateOgLocales}

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(t.meta.title)}" />
  <meta name="twitter:description" content="${esc(t.meta.description)}" />
  <meta name="twitter:image" content="${esc(ogImageUrl)}" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

  ${locale.isDefault ? renderRootLangRedirectScript() : ""}
  ${renderThemeInitScript()}
  <link rel="stylesheet" href="${esc(rootRel)}styles.css" />
  <script type="application/ld+json">${buildJsonLd(locale, t, siteUrl, canonicalUrl)}</script>
</head>
<body>
  <div class="ambient-bg" aria-hidden="true"></div>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="#top">
        <img src="${esc(rootRel)}assets/favicon.svg" alt="" width="28" height="28" />
        <span>${esc(t.nav.brand)}</span>
      </a>

      <nav class="main-nav" aria-label="Primary">
        <a href="#plugins">${esc(t.nav.plugins)}</a>
        <a href="#security">${esc(t.nav.security)}</a>
        <a href="#install">${esc(t.nav.install)}</a>
        <a href="#author">${esc(t.nav.author)}</a>
      </nav>

      <div class="header-controls">
        <button type="button" class="icon-btn" id="theme-toggle" aria-label="${esc(t.nav.themeToggle)}" title="${esc(t.nav.themeToggle)}">
          <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
          <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </button>

        <label class="lang-select-wrap">
          <span class="sr-only">${esc(t.nav.langLabel)}</span>
          <select id="lang-select" aria-label="${esc(t.nav.langLabel)}">
            ${langOptions}
          </select>
        </label>
      </div>
    </div>
  </header>

  <main id="top">
    <section class="hero container">
      <div class="hero-content">
        <div class="eyebrow">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>${esc(t.hero.eyebrow)}</span>
        </div>
        <h1>${esc(t.hero.title)}</h1>
        <p class="hero-sub">${esc(t.hero.subtitle)}</p>

        <div class="hero-actions">
          <a class="btn btn-primary" href="#plugins">${esc(t.hero.ctaPrimary)}</a>
          <a class="btn btn-ghost" href="#security">${esc(t.hero.ctaSecondary)}</a>
        </div>

        <div class="hero-install">
          <span class="install-caption">${esc(t.hero.installLabel)}</span>
          <div class="code-strip code-strip-hero" data-copy-wrap>
            <code class="code-cmd">${esc(allInstallCmd)}</code>
            <button type="button" class="copy-btn" data-copy="${esc(allInstallCmd)}" data-copied-label="${esc(t.hero.copied)}">
              <span>${esc(t.hero.copy)}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="hero-diagram" aria-label="${esc(t.hero.diagramTitle)}">
        <div class="diagram-card">
          <div class="diagram-head">
            <span class="dot-red"></span>
            <span class="dot-amber"></span>
            <span class="dot-green"></span>
            <span class="diagram-title">${esc(t.hero.diagramTitle)}</span>
          </div>

          <div class="layer-stack">
            <a href="#plugin-sandbox" class="layer-node layer-emerald">
              <div class="layer-icon">${renderPluginIcon("sandbox")}</div>
              <div class="layer-meta">
                <strong>${esc(t.hero.layer1Title)}</strong>
                <span>${esc(t.hero.layer1Sub)}</span>
              </div>
              <span class="layer-tag">01</span>
            </a>

            <div class="layer-connector" aria-hidden="true"></div>

            <a href="#plugin-mcpSandbox" class="layer-node layer-blue">
              <div class="layer-icon">${renderPluginIcon("mcpSandbox")}</div>
              <div class="layer-meta">
                <strong>${esc(t.hero.layer2Title)}</strong>
                <span>${esc(t.hero.layer2Sub)}</span>
              </div>
              <span class="layer-tag">02</span>
            </a>

            <div class="layer-connector" aria-hidden="true"></div>

            <a href="#plugin-leakGuard" class="layer-node layer-amber">
              <div class="layer-icon">${renderPluginIcon("leakGuard")}</div>
              <div class="layer-meta">
                <strong>${esc(t.hero.layer3Title)}</strong>
                <span>${esc(t.hero.layer3Sub)}</span>
              </div>
              <span class="layer-tag">03</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="opencode-strip container" aria-labelledby="opencode-heading">
      <div class="opencode-card">
        <div class="opencode-copy">
          <span class="pill-tag">${esc(t.opencode.badge)}</span>
          <h2 id="opencode-heading">${esc(t.opencode.title)}</h2>
          <p>${esc(t.opencode.text)}</p>
        </div>
        <a class="btn btn-outline opencode-cta" href="https://opencode.ai/" target="_blank" rel="noopener noreferrer">
          <span>${esc(t.opencode.link)}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>

    <section class="plugins-section container" id="plugins">
      <div class="section-head">
        <h2>${esc(t.plugins.heading)}</h2>
        <p>${esc(t.plugins.subheading)}</p>
      </div>
      <div class="plugins-stack">
        ${pluginCards}
      </div>
    </section>

    <section class="security-section container" id="security">
      <div class="section-head">
        <h2>${esc(t.security.heading)}</h2>
        <p class="intention-text">${esc(t.security.intention)}</p>
      </div>

      <div class="coverage-grid">
        <div class="coverage-card coverage-ok">
          <h3><span class="status-dot dot-ok" aria-hidden="true"></span>${esc(t.security.coveredTitle)}</h3>
          <ul>${coveredItems}</ul>
        </div>
        <div class="coverage-card coverage-no">
          <h3><span class="status-dot dot-no" aria-hidden="true"></span>${esc(t.security.uncoveredTitle)}</h3>
          <ul>${uncoveredItems}</ul>
        </div>
      </div>
    </section>

    <section class="install-section container" id="install">
      <div class="install-card">
        <div class="section-head compact">
          <h2>${esc(t.install.heading)}</h2>
          <p>${esc(t.install.subheading)}</p>
        </div>

        <div class="code-strip code-strip-wide" data-copy-wrap>
          <code class="code-cmd">${esc(allInstallCmd)}</code>
          <button type="button" class="copy-btn" data-copy="${esc(allInstallCmd)}" data-copied-label="${esc(t.hero.copied)}">
            <span>${esc(t.hero.copy)}</span>
          </button>
        </div>

        <div class="os-grid">
          <div class="os-pill"><strong>Linux</strong><span>${esc(t.install.osLinux)}</span></div>
          <div class="os-pill"><strong>macOS</strong><span>${esc(t.install.osMac)}</span></div>
          <div class="os-pill"><strong>Windows</strong><span>${esc(t.install.osWin)}</span></div>
        </div>

        <p class="companion-tip">${esc(t.install.companionTip)}</p>
      </div>
    </section>

    <section class="author-section container" id="author">
      <div class="author-card">
        <img class="author-avatar" src="${esc(rootRel)}assets/bram.jpg" alt="Bram van Oploo" width="84" height="84" loading="lazy" />
        <div class="author-info">
          <span class="author-kicker">${esc(t.author.heading)}</span>
          <h2>${esc(t.author.name)}</h2>
          <p>${esc(t.author.role)}</p>
        </div>
        <div class="author-links">
          <a class="ext-link" href="https://github.com/bramvanoploo" target="_blank" rel="noopener noreferrer">${esc(t.author.github)} ↗</a>
          <a class="ext-link" href="https://sudo.systems" target="_blank" rel="noopener noreferrer">${esc(t.author.website)} ↗</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer container">
    <p class="footer-credits">${esc(t.footer.credits)}</p>
    <nav class="footer-langs" aria-label="${esc(t.nav.langLabel)}">
      ${footerLangLinks}
    </nav>
  </footer>

  <div class="lightbox" id="lightbox" hidden aria-modal="true" role="dialog">
    <button type="button" class="lightbox-close" id="lightbox-close" aria-label="${esc(t.footer.closeLightbox)}">✕</button>
    <img id="lightbox-img" src="" alt="" />
  </div>

  <script src="${esc(rootRel)}app.js" defer></script>
  <!-- Cloudflare Web Analytics -->
  <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "f9c0ead8b47d42f78bb6050a17d2fdb3"}'></script>
  <!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}
