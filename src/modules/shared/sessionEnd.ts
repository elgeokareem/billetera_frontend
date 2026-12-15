import type { QueryClient } from "@tanstack/react-query";
import type { AnyRouter } from "@tanstack/react-router";
import { syncCooldownStore } from "../binance/syncCooldown";

/**
 * The localStorage key of the cross-tab session-end signal. A tab that ends a session writes a timestamp here; the other
 * documents read it and clear what the ended session left on screen. It holds no user data.
 */
export const SESSION_ENDED_STORAGE_KEY = "billetera.sessionEnded";

/** The part of localStorage the signal needs. */
export type SessionEndStorage = Pick<Storage, "getItem" | "setItem">;

/** The pages that stay where they are when another document ends the session. */
const PUBLIC_PATHS = ["/", "/login", "/register"];

function browserStorage(): SessionEndStorage | undefined {
  return globalThis.localStorage;
}

/** Whether pathname is one of the public pages. */
export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.includes(pathname);
}

/** The current marker, or null when storage is missing, empty or blocked. */
function sessionEndedMarker(
  getStorage: () => SessionEndStorage | undefined,
): string | null {
  try {
    return getStorage()?.getItem(SESSION_ENDED_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

/**
 * Tells every other document that the session ended. The acting document has already cleared its own cache; this only
 * writes a timestamp, so a blocked storage leaves the app usable and the other documents unaware.
 */
export function markSessionEnded(
  getStorage: () => SessionEndStorage | undefined = browserStorage,
  value: string = String(Date.now()),
): void {
  try {
    getStorage()?.setItem(SESSION_ENDED_STORAGE_KEY, value);
  } catch {
    // The other documents simply miss the signal.
  }
}

/** The part of an event target the sync listens on. */
type SyncTarget = Pick<EventTarget, "addEventListener" | "removeEventListener">;

/**
 * Calls onEnded when another document writes the session-ended marker. A storage event covers a live tab; a page restored
 * from the back/forward cache missed those events while frozen, so it checks the marker on pageshow. The listener only
 * reads storage and never writes back. Returns the function that stops it.
 */
export function connectSessionEndSync(
  target: SyncTarget,
  onEnded: () => void,
  getStorage: () => SessionEndStorage | undefined = browserStorage,
): () => void {
  let lastSeen = sessionEndedMarker(getStorage);

  const check = () => {
    const current = sessionEndedMarker(getStorage);
    if (current !== null && current !== lastSeen) {
      lastSeen = current;
      onEnded();
    }
  };
  const onStorage = (event: Event) => {
    if ((event as StorageEvent).key === SESSION_ENDED_STORAGE_KEY) {
      check();
    }
  };
  const onPageShow = (event: Event) => {
    if ((event as PageTransitionEvent).persisted) {
      check();
    }
  };

  target.addEventListener("storage", onStorage);
  target.addEventListener("pageshow", onPageShow);
  return () => {
    target.removeEventListener("storage", onStorage);
    target.removeEventListener("pageshow", onPageShow);
  };
}

/**
 * Drops everything the ended session cached in this document, resets the per-tab sync cooldown, and replaces a protected
 * page with the login page. Public pages stay, so a login page open in another tab is not pushed around.
 */
export function handleSessionEnded(
  router: AnyRouter,
  queryClient: QueryClient,
): void {
  queryClient.clear();
  syncCooldownStore.getState().reset();
  if (!isPublicPath(router.state.location.pathname)) {
    router.navigate({ to: "/login", replace: true });
  }
}
