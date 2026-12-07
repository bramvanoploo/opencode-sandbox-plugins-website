export const DEFAULT_SITE_URL = "https://bramvanoploo.github.io/opencode-sandbox-plugins-website";

export const LOCALES = [
  {
    code: "en",
    langTag: "en",
    ogLocale: "en_US",
    dir: "ltr",
    nativeName: "English",
    pathPrefix: "",
    isDefault: true
  },
  {
    code: "zh",
    langTag: "zh-CN",
    ogLocale: "zh_CN",
    dir: "ltr",
    nativeName: "中文",
    pathPrefix: "zh/"
  },
  {
    code: "hi",
    langTag: "hi",
    ogLocale: "hi_IN",
    dir: "ltr",
    nativeName: "हिन्दी",
    pathPrefix: "hi/"
  },
  {
    code: "es",
    langTag: "es",
    ogLocale: "es_ES",
    dir: "ltr",
    nativeName: "Español",
    pathPrefix: "es/"
  },
  {
    code: "fr",
    langTag: "fr",
    ogLocale: "fr_FR",
    dir: "ltr",
    nativeName: "Français",
    pathPrefix: "fr/"
  },
  {
    code: "ar",
    langTag: "ar",
    ogLocale: "ar_AR",
    dir: "rtl",
    nativeName: "العربية",
    pathPrefix: "ar/"
  },
  {
    code: "bn",
    langTag: "bn",
    ogLocale: "bn_BD",
    dir: "ltr",
    nativeName: "বাংলা",
    pathPrefix: "bn/"
  },
  {
    code: "pt",
    langTag: "pt",
    ogLocale: "pt_BR",
    dir: "ltr",
    nativeName: "Português",
    pathPrefix: "pt/"
  },
  {
    code: "nl",
    langTag: "nl-NL",
    ogLocale: "nl_NL",
    dir: "ltr",
    nativeName: "Nederlands",
    pathPrefix: "nl/"
  }
];

export const PLUGINS = [
  {
    id: "sandbox",
    pkg: "@bramvanoploo/opencode-sandbox",
    name: "opencode-sandbox",
    accent: "emerald",
    screenshot: "assets/screenshots/opencode-sandbox.png",
    installCmd: "opencode plugin add @bramvanoploo/opencode-sandbox",
    links: {
      npm: "https://www.npmjs.com/package/@bramvanoploo/opencode-sandbox",
      github: "https://github.com/bramvanoploo/opencode-sandbox",
      issues: "https://github.com/bramvanoploo/opencode-sandbox/issues",
      docs: "https://github.com/bramvanoploo/opencode-sandbox/tree/main/documentation"
    }
  },
  {
    id: "mcpSandbox",
    pkg: "@bramvanoploo/opencode-mcp-sandbox",
    name: "opencode-mcp-sandbox",
    accent: "blue",
    screenshot: "assets/screenshots/opencode-mcp-sandbox.png",
    installCmd: "opencode plugin add @bramvanoploo/opencode-mcp-sandbox",
    links: {
      npm: "https://www.npmjs.com/package/@bramvanoploo/opencode-mcp-sandbox",
      github: "https://github.com/bramvanoploo/opencode-mcp-sandbox",
      issues: "https://github.com/bramvanoploo/opencode-mcp-sandbox/issues",
      docs: "https://github.com/bramvanoploo/opencode-mcp-sandbox/tree/main/documentation"
    }
  },
  {
    id: "leakGuard",
    pkg: "@bramvanoploo/opencode-leak-guard",
    name: "opencode-leak-guard",
    accent: "amber",
    screenshot: "assets/screenshots/opencode-leak-guard.png",
    installCmd: "opencode plugin add @bramvanoploo/opencode-leak-guard",
    links: {
      npm: "https://www.npmjs.com/package/@bramvanoploo/opencode-leak-guard",
      github: "https://github.com/bramvanoploo/opencode-leak-guard",
      issues: "https://github.com/bramvanoploo/opencode-leak-guard/issues",
      docs: "https://github.com/bramvanoploo/opencode-leak-guard/tree/main/documentation"
    }
  }
];
