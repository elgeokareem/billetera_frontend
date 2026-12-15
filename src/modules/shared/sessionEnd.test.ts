import { QueryClient } from "@tanstack/react-query";
import type { AnyRouter } from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { syncCooldownStore } from "../binance/syncCooldown";
import {
  connectSessionEndSync,
  handleSessionEnded,
  markSessionEnded,
  SESSION_ENDED_STORAGE_KEY,
  type SessionEndStorage,
} from "./sessionEnd";

/** An in-memory stand-in for localStorage. */
function fakeStorage(entries: Record<string, string> = {}) {
  const map = new Map(Object.entries(entries));
  const storage: SessionEndStorage = {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
  return { map, getStorage: () => storage };
}

/** A storage that throws on every access, as a blocked one does. */
function blockedStorage(): SessionEndStorage {
  return {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };
}

/** A storage event as another tab's write dispatches it. Node has no StorageEvent, so the fields go on a plain Event. */
function storageEvent(key: string | null, newValue: string | null = null) {
  return Object.assign(new Event("storage"), { key, newValue });
}

function pageshowEvent(persisted: boolean) {
  return Object.assign(new Event("pageshow"), { persisted });
}

function fakeRouter(pathname: string) {
  const navigate = vi.fn();
  const router = {
    state: { location: { pathname, href: pathname } },
    navigate,
  } as unknown as AnyRouter;
  return { router, navigate };
}

beforeEach(() => {
  syncCooldownStore.getState().reset();
});

describe("markSessionEnded", () => {
  it("writes a timestamp under the session-ended key", () => {
    const { map, getStorage } = fakeStorage();

    markSessionEnded(getStorage, "12345");

    expect(map.get(SESSION_ENDED_STORAGE_KEY)).toBe("12345");
  });

  it("does not throw when storage is blocked", () => {
    expect(() => markSessionEnded(() => blockedStorage(), "12345")).not.toThrow();
  });

  it("does not throw when there is no storage", () => {
    expect(() => markSessionEnded(() => undefined, "12345")).not.toThrow();
  });
});

describe("connectSessionEndSync", () => {
  it("calls onEnded when another document writes the marker", () => {
    const { getStorage } = fakeStorage();
    const target = new EventTarget();
    const onEnded = vi.fn();
    connectSessionEndSync(target, onEnded, getStorage);

    markSessionEnded(getStorage, "12345");
    target.dispatchEvent(storageEvent(SESSION_ENDED_STORAGE_KEY, "12345"));

    expect(onEnded).toHaveBeenCalledTimes(1);
  });

  it("ignores other storage keys", () => {
    const { getStorage } = fakeStorage();
    const target = new EventTarget();
    const onEnded = vi.fn();
    connectSessionEndSync(target, onEnded, getStorage);

    markSessionEnded(getStorage, "12345");
    target.dispatchEvent(storageEvent("billetera.showBalances", "true"));

    expect(onEnded).not.toHaveBeenCalled();
  });

  it("calls onEnded once per new marker value", () => {
    const { getStorage } = fakeStorage();
    const target = new EventTarget();
    const onEnded = vi.fn();
    connectSessionEndSync(target, onEnded, getStorage);

    markSessionEnded(getStorage, "12345");
    target.dispatchEvent(storageEvent(SESSION_ENDED_STORAGE_KEY, "12345"));
    target.dispatchEvent(storageEvent(SESSION_ENDED_STORAGE_KEY, "12345"));
    expect(onEnded).toHaveBeenCalledTimes(1);

    markSessionEnded(getStorage, "67890");
    target.dispatchEvent(storageEvent(SESSION_ENDED_STORAGE_KEY, "67890"));
    expect(onEnded).toHaveBeenCalledTimes(2);
  });

  it("does not fire for a marker that was already present when it connected", () => {
    const { getStorage } = fakeStorage();
    markSessionEnded(getStorage, "12345");
    const target = new EventTarget();
    const onEnded = vi.fn();
    connectSessionEndSync(target, onEnded, getStorage);

    expect(onEnded).not.toHaveBeenCalled();
  });

  it("detects a marker written while the page was frozen", () => {
    const { getStorage } = fakeStorage();
    const target = new EventTarget();
    const onEnded = vi.fn();
    connectSessionEndSync(target, onEnded, getStorage);

    markSessionEnded(getStorage, "12345");
    target.dispatchEvent(pageshowEvent(true));

    expect(onEnded).toHaveBeenCalledTimes(1);
  });

  it("does not react to an ordinary pageshow", () => {
    const { getStorage } = fakeStorage();
    const target = new EventTarget();
    const onEnded = vi.fn();
    connectSessionEndSync(target, onEnded, getStorage);

    markSessionEnded(getStorage, "12345");
    target.dispatchEvent(pageshowEvent(false));

    expect(onEnded).not.toHaveBeenCalled();
  });

  it("stops listening when the returned cleanup runs", () => {
    const { getStorage } = fakeStorage();
    const target = new EventTarget();
    const onEnded = vi.fn();
    const cleanup = connectSessionEndSync(target, onEnded, getStorage);

    cleanup();
    markSessionEnded(getStorage, "12345");
    target.dispatchEvent(storageEvent(SESSION_ENDED_STORAGE_KEY, "12345"));
    target.dispatchEvent(pageshowEvent(true));

    expect(onEnded).not.toHaveBeenCalled();
  });
});

describe("handleSessionEnded", () => {
  it("clears the cache, resets the sync cooldown and replaces a protected page with login", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["movements", "list"], [{ id: 1 }]);
    syncCooldownStore.getState().start(60, Date.now());
    const { router, navigate } = fakeRouter("/movements");

    handleSessionEnded(router, queryClient);

    expect(queryClient.getQueryData(["movements", "list"])).toBeUndefined();
    expect(syncCooldownStore.getState().until).toBeNull();
    expect(navigate).toHaveBeenCalledWith({ to: "/login", replace: true });
  });

  it("clears the cache but does not navigate away from the login page", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["movements", "list"], [{ id: 1 }]);
    const { router, navigate } = fakeRouter("/login");

    handleSessionEnded(router, queryClient);

    expect(queryClient.getQueryData(["movements", "list"])).toBeUndefined();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("leaves the register page alone too", () => {
    const queryClient = new QueryClient();
    const { router, navigate } = fakeRouter("/register");

    handleSessionEnded(router, queryClient);

    expect(navigate).not.toHaveBeenCalled();
  });

  it("leaves the landing page alone", () => {
    const queryClient = new QueryClient();
    const { router, navigate } = fakeRouter("/");

    handleSessionEnded(router, queryClient);

    expect(navigate).not.toHaveBeenCalled();
  });
});
