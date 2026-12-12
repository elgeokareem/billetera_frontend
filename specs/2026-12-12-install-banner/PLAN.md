---
title: "Implementation Plan: Install Banner"
change: install-banner-1
type: feature
spec: ./SPEC.md
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Implementation Plan: Install Banner

**Spec:** [SPEC.md](./SPEC.md). Rules B1-B5 are there. Small change, three files plus locales.

1. `src/modules/shared/components/InstallBanner.tsx`: the local `InstallPromptEvent` type, the `beforeinstallprompt` listener (with the standalone guard and the localStorage dismissal check), `prompt()` on the captured event, and the Mantine banner (title, Install button, close `ActionIcon` reusing `common.close`).
2. `src/modules/shared/components/RootLayout.tsx`: mount `<InstallBanner />` beside `<PwaUpdatePrompt />`.
3. Locales: `common.installTitle` ("Install Billetera" / "Instala Billetera"), `common.installAction` ("Install" / "Instalar").

## Checks

```sh
pnpm verify
git status --short
```

## Browser check (user, after deploy)

Chrome fires the event on its own schedule: on Android, open the site once or twice after the deploy → the banner appears → Install → Chrome's dialog. Close it instead → it stays gone; the ⋮ menu keeps working. iPhone shows nothing (by design).
