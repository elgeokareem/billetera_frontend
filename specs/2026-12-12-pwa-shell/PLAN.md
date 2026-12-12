---
title: "Implementation Plan: PWA Shell"
change: pwa-shell-1
type: feature
spec: ./SPEC.md
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Implementation Plan: PWA Shell

**Spec:** [SPEC.md](./SPEC.md). Rules B1-B7, the design and the acceptance criteria are there. This plan gives the order and the exact edits.

Rules:

- Never commit. Never open, read, `cat`, `grep` or print `.env` or any `.env.*` file.
- Change only the files below. No route, API, backend or auth change. If something else seems to need a change, stop and say so in the report.

One phase, about 120 changed lines, 8 files plus generated icons.

## Steps

1. `pnpm add -D vite-plugin-pwa` and note the resolved version here: **2.0.0** (with it, `workbox-window` 7.4.1 — the register module imports it, so it had to be installed too).
2. Icons from `public/assets/billetera-logo-white.png` with ImageMagick into `public/icons/`: `icon-192.png`, `icon-512.png` (resized as-is), `icon-maskable-192.png`, `icon-maskable-512.png` (a `#0F2A26` field with the logo at 76% centered, inside the maskable safe zone).
3. `vite.config.ts`: add `VitePWA` after `TanStackRouterVite()` — `registerType: "prompt"`, the B1 manifest, `includeAssets` for the small favicons, `navigateFallback: "/index.html"`, and the two font `runtimeCaching` rules. No `runtimeCaching` for the API origin (B4).
4. `src/vite-env.d.ts`: add `/// <reference types="vite-plugin-pwa/client" />`.
5. `src/modules/shared/components/PwaUpdatePrompt.tsx` (new): `registerSW` with `onNeedRefreshToBeReloaded` arming the banner, a Mantine `Paper` fixed bottom-center with the two texts, Reload calling `updateSW(true)`. `onOfflineReady` does nothing.
6. `src/modules/shared/components/RootLayout.tsx`: render `<PwaUpdatePrompt />` inside `MantineProvider` after `ToastContainer`.
7. `src/locales/en.json` + `es.json`: `common.pwaUpdate` ("A new version is ready." / "Hay una nueva versión lista.") and `common.pwaReload` ("Reload" / "Recargar").
8. `netlify.toml`: `no-cache` header blocks for `/sw.js` and `/manifest.webmanifest` (B6).
9. `CLAUDE.md` Deploy section: one line for the PWA and its headers.

## Checks

```sh
pnpm verify
ls dist/sw.js dist/manifest.webmanifest
git status --short
```

`pnpm verify` covers api:check, lint, tests and build; the build must emit the worker and the manifest. `git status --short` must list only the files above plus the spec folder and `package.json`/`pnpm-lock.yaml` from step 1.

## Browser check (after deploy)

1. On the deployed site, DevTools → Application: `sw.js` registered, `manifest.webmanifest` parsed with the four icons, the precache holds the JS/CSS/HTML/favicons, and the API origin is in no cache.
2. Network → Offline, reload: the shell opens (data errors show as today's network errors).
3. On a phone: install/add-to-home-screen, open full-screen, check the icon.
4. After the next deploy: the banner shows; Reload picks up the new version.

## Implementation State

Implemented on 2026-12-12, uncommitted.

- Checks: `pnpm verify` passes — api:check, lint (clean), tests (40 files, 570 tests), and the build, which emits `dist/sw.js` (2.5 kB), `dist/workbox-af8685ab.js` and `dist/manifest.webmanifest` (590 B, four icons, `display: standalone`, colors `#0F2A26`).
- The emitted worker holds 22 precache entries: the hashed JS/CSS, `index.html` (the `navigateFallback`), the favicons, the manifest and the four icons — the big `public/assets` logos are not precached. The API origin appears in `sw.js` nowhere; the two Google Fonts rules are the only runtime caching.
- Deviations found while building:
  1. `vite-plugin-pwa@2.0.0` renamed the prompt callback: `RegisterSWOptions` has `onNeedRefresh`, not `onNeedRefreshToBeReloaded` (read from the installed `types/index.d.ts` and the runtime, which fires it on the `waiting` event).
  2. The `virtual:pwa-register` module imports `workbox-window`, which pnpm doesn't hoist from the plugin — added as its own devDependency (7.4.1); without it the build fails to resolve the import.
  3. The maskable icons came out of ImageMagick as 16-bit PNGs (563 kB for the 512). Re-encoded every icon with `-strip -colors 256`: all four together went from ~830 kB to ~24 kB, with the art bounding box unchanged (the maskable content sits at radius 196 of the 204.8 safe radius).
- The browser check is left for the user after the deploy, with the steps above.
- **Installability follow-up, fixed 2026-12-12:** Netlify serves `.webmanifest` as `application/octet-stream`, which Chrome refuses, so no browser offered to install the app even though everything else worked. Fixed first with a `Content-Type: application/manifest+json` header in `netlify.toml`; since the move to the VPS (specs/2026-12-12-vps-hosting), the same header lives in the nginx vhost, and `netlify.toml` is deleted: its SPA rewrite, no-cache rules and manifest type all moved to `/etc/nginx/sites-available/billetera-frontend.conf`.
