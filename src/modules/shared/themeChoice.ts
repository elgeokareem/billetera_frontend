import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { DEFAULT_SCHEME, SCHEME_NAMES, type SchemeName } from "./theme";

const STORAGE_KEY = "billetera.scheme";

export type SchemeChoiceState = {
  /** The scheme the app shows, kept for the next visit. */
  name: SchemeName;
  /** Picks a scheme and keeps it. */
  set: (name: SchemeName) => void;
};

function readStoredScheme(): SchemeName {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return SCHEME_NAMES.includes(stored as SchemeName)
      ? (stored as SchemeName)
      : DEFAULT_SCHEME;
  } catch {
    return DEFAULT_SCHEME;
  }
}

/** The scheme choice of this tab. Like the language, it is a per-device preference. */
export function createSchemeChoiceStore() {
  return createStore<SchemeChoiceState>()((set) => ({
    name: readStoredScheme(),
    set: (name) => {
      try {
        localStorage.setItem(STORAGE_KEY, name);
      } catch {
        // The choice just won't survive a reload.
      }
      set({ name });
    },
  }));
}

/** The app's one scheme choice. RootLayout and the picker read the same store, so they always agree. */
export const schemeChoiceStore = createSchemeChoiceStore();

/** The scheme the app shows now. */
export function useSchemeChoice(): SchemeName {
  return useStore(schemeChoiceStore, (state) => state.name);
}
