import { describe, expect, it } from "vitest";
import {
  INK_ON_ACCENT,
  SCHEMES,
  SCHEME_NAMES,
  SCHEME_THEMES,
  DEFAULT_SCHEME,
} from "./theme";

const HEX = /^#[0-9A-F]{6}$/;

describe("the scheme registry", () => {
  it("every scheme has ten six-digit shades, and a hex accent, ink and chart family", () => {
    for (const name of SCHEME_NAMES) {
      const scheme = SCHEMES[name];
      expect(scheme.dark).toHaveLength(10);
      for (const shade of scheme.dark) {
        expect(shade).toMatch(HEX);
      }
      expect(scheme.accent).toMatch(HEX);
      expect(scheme.ink).toMatch(HEX);
      expect(scheme.chart).toHaveLength(10);
      for (const shade of scheme.chart) {
        expect(shade).toMatch(HEX);
      }
    }
  });

  it("the chart tones are all distinct across schemes, so every family is a real change", () => {
    const tones = new Set(SCHEME_NAMES.map((name) => SCHEMES[name].chart[0]));
    expect(tones.size).toBe(SCHEME_NAMES.length);
  });

  it("the accents are all distinct, so every scheme is a real change", () => {
    const accents = new Set(SCHEME_NAMES.map((name) => SCHEMES[name].accent));
    expect(accents.size).toBe(SCHEME_NAMES.length);
  });

  it("the ink is much darker than the accent's first shade, so text on accent stays readable", () => {
    for (const name of SCHEME_NAMES) {
      const scheme = SCHEMES[name];
      const ink = Number.parseInt(scheme.ink.slice(1), 16);
      const accent = Number.parseInt(scheme.accent.slice(1), 16);
      // A crude luminance check: the ink's green channel sits well below the accent's.
      expect((ink >> 8) & 0xff).toBeLessThan((accent >> 8) & 0xff);
    }
  });

  it("every scheme builds a theme whose primary color is the accent", () => {
    for (const name of SCHEME_NAMES) {
      expect(SCHEME_THEMES[name].primaryColor).toBe("accent");
      expect(SCHEME_THEMES[name].colors?.ink?.[0]).toBe(SCHEMES[name].ink);
      expect(SCHEME_THEMES[name].colors?.chart?.[0]).toBe(SCHEMES[name].chart[0]);
    }
  });

  it("the default is Forest, and the ink is a theme variable, not a color", () => {
    expect(DEFAULT_SCHEME).toBe("forest");
    expect(INK_ON_ACCENT).toBe("var(--mantine-color-ink-0)");
  });
});
