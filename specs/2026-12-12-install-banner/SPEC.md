---
title: Install Banner
spec_type: tech
type: feature
status: draft
domain: Platform
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Install Banner

## Problem

The PWA meets every install criterion now that the VPS serves the manifest correctly, but Chrome doesn't always show its own prompt — on mobile the user found only the ⋮ menu entry. There is a standard way to offer installation from the app itself: capture the `beforeinstallprompt` event, and show an in-app Install button that fires Chrome's native dialog on the user's click.

## Behaviour

| # | Rule |
|---|------|
| B1 | The app listens for `beforeinstallprompt`. Capturing it (with `preventDefault()`) also stops Chrome's own mini-infobar from appearing, so the offer is ours to make. |
| B2 | When the event fires, and the app isn't already running installed (`display-mode: standalone`), a small fixed banner shows: "Install Billetera" with an Install button and a close control. |
| B3 | Install calls `prompt()` on the captured event — Chrome's native install dialog, on the user's click — and the banner clears on either outcome. Closing the banner remembers the dismissal in `localStorage`, so it never nags again; the browser menu remains the permanent path. |
| B4 | The banner simply never appears where the event never fires: Safari (iPhone and Mac) and any browser with the app already installed or recently dismissed. Nothing is special-cased for them. |
| B5 | No API, backend, manifest or service-worker change. Two locale keys, EN/ES. |

## Design

- `src/modules/shared/components/InstallBanner.tsx`: an `InstallPromptEvent` shape declared locally (the DOM lib doesn't type it), the listener in an effect, and the banner rendered `pos="fixed"` bottom-center like `PwaUpdatePrompt`. When both banners are up at once they overlap briefly; the update one wins (rendered after it) and is transient by design.
- Mounted in `RootLayout` beside `PwaUpdatePrompt`, so it appears on every route.
- Locales: `common.installTitle`, `common.installAction`.

Out of scope: iOS-specific "how to install" instructions, an in-menu install entry, and forcing the offer (impossible by design — Chrome fires the event when it's ready).

## Acceptance criteria

- On Android Chrome, after a visit or two, the banner appears; Install opens Chrome's native dialog; accepting installs the app and the banner never returns (the event stops firing for installed apps).
- Closing the banner hides it and it stays hidden across visits (localStorage), while ⋮ → Install app keeps working.
- On an already-installed copy (standalone), no banner ever.
- iPhone: no banner (expected), Share → Add to Home Screen unchanged.
- `pnpm verify` passes.

## Open questions

None.
