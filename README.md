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

Set `SITE_URL` when building (for example if using a custom domain instead of GitHub Pages project URL):

```bash
SITE_URL="https://security.sudo.systems" npm run build
```

## Deploy to GitHub Pages

1. Push the `main` branch to `bramvanoploo/opencode-sandbox-plugins-website`.
2. In the GitHub repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` workflow builds `dist/`, verifies all translations and links, and deploys automatically on every push to `main`.
