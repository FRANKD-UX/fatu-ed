# FATU.E.D — Workers vs GitHub Pages Discrepancy: Root Cause Analysis

**Date**: 2026-11-29
**Investigation**: Visual and content mismatch between deployments

---

## Discrepancy Confirmed

| Element | GitHub Pages (approved) | Workers (current) |
|---|---|---|
| Hero tagline | "Fashion, craft & individuality" | "A South African enterprise · Est. 2003" |
| Hero heading | "Elegance rooted in heritage" | Missing entirely |
| Secondary tagline | "Fashion, craft & individuality" | "Your Vision. Our Creativity." |
| Design layout | Fashion-forward, lookbook, collections | Older three-division card layout |
| Navigation | "Home", "Designs", "Our Story", "General Trading", "Academy", "Contact" + "Request a Design" CTA | "Home", "Our Story", "General Trading", "Designs", "Academy", "Contact" |
| Source branch | `origin/main` @ `f9ebabe` | `cloudflare/migrate-to-workers-static-assets` @ `0abb8b2` |

---

## Root Cause

**The `cloudflare/migrate-to-workers-static-assets` branch was created from `main` at commit `9c0794d` (November 9) — before 11 additional commits were pushed to `origin/main` on November 24.**

### Timeline

| Date | Event |
|---|---|
| 2026-11-09 | `main` HEAD = `9c0794d` — last common ancestor |
| 2026-11-09 | `cloudflare/migrate-to-workers-static-assets` branched |
| 2026-11-24 | 11 commits pushed to `origin/main` (approved fashion redesign) |
| 2026-11-24 | GitHub Pages deployed from `origin/main` @ `f9ebabe` |
| 2026-11-29 | Workers deployed from stale migration branch @ `0abb8b2` |

### Commits Missing from Migration Branch

```
f9ebabe Replace existing Academy artwork and remove added portrait block
fee92e5 Update Academy workshop portrait and replace setting placeholders with vector icons
769da1f Update business physical address and contact map
a4b28aa Sync approved division branding and Designs improvements
756392f Update navigation to approved General Trading identity
df0fa40 Create animated Designs lookbook with slow fashion carousel
1de9e52 Refine FATU.E.D fashion identity and homepage presentation
3987f93 Redesign Designs page with photo portfolio
d42a87a Merge pull request #1 from FRANKD-UX/copilot/fix-github-actions-build-job
63c8fc4 Fix export checker to allow internal asset links
f91a332 Initial plan
```

### Affected Files (vs approved design)

**New files missing from deployment** (37 source files):
- `src/app/designs/Designs.module.scss`
- `src/app/designs/DesignsPortfolio.tsx`
- `src/app/designs/Lookbook.module.scss`
- `src/app/designs/LookbookGallery.tsx`
- `src/app/designs/generate-previews.mjs`
- `src/app/designs/lookbook-previews.ts`
- `src/components/divisions/DivisionLogo.module.scss`
- `src/components/divisions/DivisionLogo.tsx`
- `src/components/home/heritage-diamonds.svg`
- `src/components/layout/FashionMark.tsx`
- 27 lookbook WebP images in `public/images/designs/lookbook/`
- 7 branding assets in `public/images/branding/`

**Modified files at stale version** (18 source files):
- `src/app/page.tsx` — wrong homepage design
- `src/app/designs/page.tsx` — wrong designs page
- `src/app/layout.tsx` — missing favicon/metadata
- `src/config/site.ts` — old address
- `src/components/home/Home.module.scss` — wrong styles
- `src/components/layout/Header.tsx` — old navigation
- `src/components/navigation/Navigation.*` — old nav
- `package.json` — missing `motion` dependency
- `scripts/check-static-export.mjs` — missing icon handling
- Plus Academy, Contact, General Trading pages

---

## Remediation

### Action: Rebuild from `origin/main`

Created new branch `cloudflare/deploy-approved-design` based on `origin/main` (`f9ebabe`) — the same commit that deployed to GitHub Pages successfully.

**Deployment configuration ported from migration branch:**
- `wrangler.jsonc` ✅
- `.github/workflows/cloudflare-workers.yml` ✅
- `docs/adr/ADR-001-cloudflare-workers-static-assets.md` ✅
- `docs/phase5-dns-onboarding.md` ✅

**Preserved from `origin/main`:**
- All application source (homepage redesign, lookbook, branding)
- All public assets (lookbook images, branding images)
- `package.json` (with `motion` dependency)
- `scripts/check-static-export.mjs` (handles icon/apple-touch-icon)
- `.github/workflows/pages.yml` (unchanged, continues GitHub Pages)

**Not ported** (stale, conflicts with approved design):
- Migration branch's Academy changes (origin/main has its own approved Academy changes)
- Migration branch's `scripts/check-static-export.mjs` modifications (main has a better version)
- Migration branch's `.env.example`, `.gitignore`, `README.md` (main's versions are fine; deployment docs cover the rest)

### Out of Scope

- DNS zone and custom domain bindings are persistent (not affected by code changes)
- GitHub Pages deployment unaffected
- No design modifications
