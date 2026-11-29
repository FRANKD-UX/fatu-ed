# ADR-001: Cloudflare Workers Static Assets for FATU.E.D

**Date**: 2026-11-29
**Status**: Proposed
**Author**: Agent-led migration

## Context

FATU.E.D is a purely static Next.js corporate website. It exports six HTML pages, CSS, JavaScript bundles, images, a sitemap, robots.txt, and a 404 page via `next build` with `output: "export"`. There is no Node.js server runtime, no API routes, no SSR, no database, no authentication, and no server-side form handling.

The site currently deploys to GitHub Pages at `https://frankd-ux.github.io/fatu-ed/`. The repository subpath `/fatu-ed` requires Next.js `basePath`, trailing slashes, and unoptimized images — all configuration that does not apply when the site is served from a root domain.

The production domain `fatued.co.za` is registered at HostAfrica. The Cloudflare account is on the free tier with zero existing zones, Pages projects, or Workers.

## Decision

**Deploy FATU.E.D to Cloudflare Workers Static Assets** (not Cloudflare Pages).

### Rationale

1. **Official Cloudflare recommendation.** The [Workers Best Practices](https://developers.cloudflare.com/workers/best-practices/) doc states: *"Workers Static Assets is the recommended way to deploy static sites… If you are starting a new project, use Workers instead of Pages."*

2. **Simpler configuration.** Workers Static Assets requires only a `wrangler.jsonc` pointing `assets.directory` at `./out`. No Worker script is needed. Pages would require similar effort but is no longer the recommended target.

3. **No runtime.** FATU.E.D has zero server-side logic. A Worker script would be empty boilerplate. Workers Static Assets with no `main` entry point is the correct fit — it serves static files with no compute overhead.

4. **Workers Builds for CI.** The [GitHub Pages → Workers migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/github-pages-to-workers/) describes GitHub-connected Workers Builds that trigger `npm run build` and `npx wrangler deploy` on every push. This replaces the existing GitHub Actions `.github/workflows/pages.yml`.

5. **Preview URLs.** Workers Builds automatically create preview deployments for pull requests — a feature GitHub Pages lacks.

6. **Free tier compatibility.** Workers Static Assets is included in the free plan. No paid services are required.

### Alternatives considered

| Option | Verdict |
|---|---|
| **Cloudflare Pages** | Functional but deprecated as the recommended path. No material advantage over Workers Static Assets for a pure static site. |
| **Keep GitHub Pages** | No custom domain support without a subpath. `basePath: /fatu-ed` pollutes all URLs, canonicals, sitemap, and asset paths. Rejected. |
| **Workers with Express/Next.js server** | Unnecessary runtime. The site has no SSR, no API, no form backend. Introduces cost and complexity. Rejected. |
| **R2 bucket with custom domain** | Possible but lacks Workers Builds CI integration, preview URLs, and the caching/CDN benefits of Workers. Rejected. |

### Consequences

- **Positive**: Root-domain serving eliminates `basePath`, trailing slashes, and unoptimized images configuration. All URLs become clean (`/about` instead of `/fatu-ed/about`).
- **Positive**: Workers Builds provides automated CI from GitHub with preview URLs.
- **Positive**: Single `wrangler.jsonc` replaces the GitHub Actions workflow.
- **Neutral**: The existing GitHub Pages workflow must be preserved until production acceptance, requiring a separate build configuration.
- **Neutral**: DNS must be migrated from HostAfrica to Cloudflare for custom domain binding (`fatued.co.za`).

## Implementation plan

1. Create `wrangler.jsonc` pointing at `./out`.
2. Update `next.config.ts` to support both GitHub Pages (`STATIC_EXPORT` + `basePath`) and Workers (static export with empty `basePath`).
3. Update site configuration and environment variables for root-domain serving.
4. Adjust the `check:export` script for non-GitHub-Pages deployment (404 handling differs).
5. Preserve `.github/workflows/pages.yml` for continued GitHub Pages availability.
6. Create a new GitHub Actions workflow (or Workers Builds configuration) for Cloudflare deployment.
7. Deploy to `*.workers.dev` for acceptance testing.
8. Migrate DNS and bind `fatued.co.za` after approval.
