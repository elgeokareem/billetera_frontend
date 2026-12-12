/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import react from "@vitejs/plugin-react-swc";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";

// The project doesn't install @types/node, so declare the part of `process`
// this file uses. Type-only: nothing is emitted and the real Node object is used.
declare const process: {
  cwd(): string;
  env: Record<string, string | undefined>;
};

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  // Deploy builds (the CI deploy job sets DEPLOY=true) must know the API origin. Without it, requests go to the
  // site itself and fail in confusing ways, so stop the build instead. Local builds set no DEPLOY and stay as they were.
  if (command === "build" && mode === "production" && process.env.DEPLOY === "true") {
    // Same sources as Vite's own env handling; process.env wins over .env files.
    const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
    if (!env.VITE_BACKEND_ENDPOINT?.trim()) {
      throw new Error(
        "VITE_BACKEND_ENDPOINT is missing or empty. Set it in the deploy environment " +
          "to the API origin, e.g. https://api-billetera.william-vegas.com"
      );
    }
  }

  return {
    plugins: [
      TanStackRouterVite(),
      react(),
      // The installable shell (specs/2026-12-12-pwa-shell). generateSW precaches the app shell
      // and the fonts; the API origin has no runtimeCaching rule, so its requests stay
      // network-only and no money data is ever kept offline. registerType "prompt" leaves the
      // running version alone until the banner's reload activates the waiting worker.
      VitePWA({
        registerType: "prompt",
        includeAssets: ["favicon.svg", "favicon-32.png", "apple-touch-icon.png"],
        manifest: {
          name: "Billetera",
          short_name: "Billetera",
          description: "Track your Binance balances and spending in USD.",
          lang: "en",
          start_url: "/",
          scope: "/",
          display: "standalone",
          orientation: "portrait",
          background_color: "#0F2A26",
          theme_color: "#0F2A26",
          icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
            {
              src: "/icons/icon-maskable-192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "maskable",
            },
            {
              src: "/icons/icon-maskable-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          // A deep link opened offline resolves to the shell, like Netlify's SPA rewrite does online.
          navigateFallback: "/index.html",
          // Fonts are immutable and carry no data, so the offline shell keeps its typefaces.
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.hostname === "fonts.googleapis.com",
              handler: "StaleWhileRevalidate",
              options: { cacheName: "google-fonts-stylesheets" },
            },
            {
              urlPattern: ({ url }) => url.hostname === "fonts.gstatic.com",
              handler: "CacheFirst",
              options: {
                cacheName: "google-fonts-assets",
                expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              },
            },
          ],
        },
      }),
    ],
    // Tests run in one fixed zone, so every run is the same on every machine (Chart Time Axis B12). Santiago has DST changes at
    // midnight, the hardest case for the time axis. forks, not threads: TZ only takes effect in a new process.
    test: { env: { TZ: "America/Santiago" }, pool: "forks" },
  };
});
