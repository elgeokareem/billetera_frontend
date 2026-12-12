import { Outlet, useRouteContext } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ToastContainer } from "react-toastify";
import { MantineProvider } from "@mantine/core";
import { SCHEME_THEMES } from "../theme";
import { useSchemeChoice } from "../themeChoice";
import { theme } from "../theme";
import { PwaUpdatePrompt } from "./PwaUpdatePrompt";
import { InstallBanner } from "./InstallBanner";
import "react-toastify/dist/ReactToastify.css";
import "@mantine/core/styles.css";

export function RootLayout() {
  const { queryClient } = useRouteContext({ from: "__root__" });
  // The whole app follows the scheme choice at once: Mantine regenerates every color variable.
  const scheme = useSchemeChoice();

  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider theme={SCHEME_THEMES[scheme] ?? theme} forceColorScheme="dark">
        <Outlet />
        <ToastContainer theme="dark" />
        <PwaUpdatePrompt />
        <InstallBanner />
      </MantineProvider>
      {import.meta.env.DEV && (
        <>
          <TanStackRouterDevtools />
          <ReactQueryDevtools />
        </>
      )}
    </QueryClientProvider>
  );
}
