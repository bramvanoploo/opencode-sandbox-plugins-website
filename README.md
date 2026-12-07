# OpenCode Security Suite Website

Static multilingual website for the three OpenCode security plugins by Bram van Oploo:

- [`@bramvanoploo/opencode-sandbox`](https://github.com/bramvanoploo/opencode-sandbox)
- [`@bramvanoploo/opencode-mcp-sandbox`](https://github.com/bramvanoploo/opencode-mcp-sandbox)
- [`@bramvanoploo/opencode-leak-guard`](https://github.com/bramvanoploo/opencode-leak-guard)

## Local Build & Preview

```bash
npm run build
npm run check
npm run preview
```

Then open <http://127.0.0.1:4173/>.

## Custom Domain / Base URL

Set `SITE_URL` when building locally, or set a repository variable named `SITE_URL` under **Settings → Secrets and variables → Actions → Variables** in GitHub (for example `https://opencode.sudo.systems`):

```bash
SITE_URL="https://opencode.sudo.systems" npm run build
```

## Deploy to GitHub Pages

1. In the GitHub repository **Settings → Pages**, keep **Source** set to **GitHub Actions**.
2. `.github/workflows/ci.yml` validates builds, translations, and links on every push and pull request to `main`.
3. `.github/workflows/deploy.yml` builds and deploys automatically whenever a new **GitHub Release** is published (or when triggered manually via **Actions → Deploy to GitHub Pages → Run workflow**).
