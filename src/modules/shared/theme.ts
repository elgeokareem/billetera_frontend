import {
  colorsTuple,
  createTheme,
  type MantineColorsTuple,
  type MantineThemeOverride,
} from "@mantine/core";

/**
 * The color of text that sits on an accent surface, as a theme variable: every scheme carries its own ink color, and
 * the components that use this never change. The active scheme decides what it is.
 */
export const INK_ON_ACCENT = "var(--mantine-color-ink-0)";

/**
 * One full dark identity: the surface scale, the accent, the ink that sits on the accent, and the chart's supporting
 * tones. The chart tuple's first three entries are those tones — the soft tone, the deeper tone and the pale one, in
 * the order the category segments use them — and the rest is padding the charts never read: Mantine colors are
 * ten-shade tuples by definition.
 */
export interface Scheme {
  /** Mantine reads its dark theme from this scale: 0 text, 2 dimmed, 4 borders, 5 hover, 6 surfaces, 7 page. */
  dark: MantineColorsTuple;
  /** One hex for the accent; colorsTuple grows the ten shades Mantine needs. */
  accent: string;
  /** One hex for the ink on accent surfaces, which becomes the scheme's `ink` color. */
  ink: string;
  /** The category segments' supporting tones: [soft, deeper, pale] then padding. */
  chart: MantineColorsTuple;
}

/** The chart tones of a scheme: the three the category segments read. */
function chartTones(soft: string, deeper: string, pale: string, dark: MantineColorsTuple): MantineColorsTuple {
  return [soft, deeper, pale, dark[7], dark[7], dark[7], dark[7], dark[7], dark[7], dark[7]];
}

const FOREST_DARK: MantineColorsTuple = [
  "#EEF5F1",
  "#D5E3DC",
  "#B4CBC1",
  "#8BA89C",
  "#4A7266",
  "#2B5247",
  "#16372F",
  "#0F2A26",
  "#0B211D",
  "#071815",
];

const FOREST: Scheme = {
  dark: FOREST_DARK,
  accent: "#C8F169",
  ink: "#16270C",
  chart: chartTones("#8FC7A8", "#5C9C86", "#EEF5F1", FOREST_DARK),
};

const OCEAN_DARK: MantineColorsTuple = [
  "#EAF3FA",
  "#CFE3F1",
  "#ABC9E2",
  "#7FA8D0",
  "#3F6E9C",
  "#27537C",
  "#16344E",
  "#102436",
  "#0B1B29",
  "#071320",
];

const OCEAN: Scheme = {
  dark: OCEAN_DARK,
  accent: "#6FC3FF",
  ink: "#0A2233",
  chart: chartTones("#8FB9D5", "#5C87A8", "#EAF2F8", OCEAN_DARK),
};

const GRAPE_DARK: MantineColorsTuple = [
  "#F3EFFA",
  "#DFD4F1",
  "#C0B0E4",
  "#9B86CF",
  "#5A4691",
  "#3E2E70",
  "#251C48",
  "#191333",
  "#120E25",
  "#0B0817",
];

const GRAPE: Scheme = {
  dark: GRAPE_DARK,
  accent: "#C9A6FF",
  ink: "#1E1033",
  chart: chartTones("#B4A6D6", "#7E6CB0", "#F1EDF8", GRAPE_DARK),
};

const AMBER_DARK: MantineColorsTuple = [
  "#FBF3E6",
  "#F2E3C9",
  "#E4CDA5",
  "#D0AE7D",
  "#8A6A3D",
  "#634929",
  "#3D2D19",
  "#2B1F12",
  "#1D150C",
  "#120C07",
];

const AMBER: Scheme = {
  dark: AMBER_DARK,
  accent: "#F5C86A",
  ink: "#2A1E08",
  chart: chartTones("#D8BC90", "#AC8A5B", "#FAF1E3", AMBER_DARK),
};

const GRAPHITE_DARK: MantineColorsTuple = [
  "#F1F2F2",
  "#DBDDDD",
  "#C0C3C3",
  "#9DA1A1",
  "#555B5B",
  "#3A3F3F",
  "#242828",
  "#191C1C",
  "#121414",
  "#0B0D0D",
];

const GRAPHITE: Scheme = {
  dark: GRAPHITE_DARK,
  accent: "#F5B071",
  ink: "#231604",
  chart: chartTones("#A9B0B3", "#747C7F", "#F0F1F1", GRAPHITE_DARK),
};

/** The app's schemes, in the order the Settings picker shows them. Forest is the default. */
export const SCHEMES = {
  forest: FOREST,
  ocean: OCEAN,
  grape: GRAPE,
  amber: AMBER,
  graphite: GRAPHITE,
} as const;

export type SchemeName = keyof typeof SCHEMES;
export const SCHEME_NAMES = Object.keys(SCHEMES) as readonly SchemeName[];
export const DEFAULT_SCHEME: SchemeName = "forest";

/** The theme settings every scheme shares; only the four colors vary. */
function schemeTheme({ dark, accent, ink, chart }: Scheme): MantineThemeOverride {
  return createTheme({
    colors: {
      dark,
      accent: colorsTuple(accent),
      ink: colorsTuple(ink),
      chart,
    },
    primaryColor: "accent",
    primaryShade: 6,
    fontFamily: "'DM Sans', sans-serif",
    headings: {
      fontFamily: "'Bricolage Grotesque', sans-serif",
      fontWeight: "700",
    },
    defaultRadius: "md",
    components: {
      Input: { defaultProps: { size: "md" } },
      InputWrapper: { defaultProps: { size: "md" } },
      // Interactive targets are at least 44px tall. Mantine's default button size is sm (36px).
      Button: { defaultProps: { mih: 44 } },
    },
  });
}

/** Every scheme's finished theme, built once at load. RootLayout picks by the stored choice. */
export const SCHEME_THEMES: Record<SchemeName, MantineThemeOverride> = {
  forest: schemeTheme(FOREST),
  ocean: schemeTheme(OCEAN),
  grape: schemeTheme(GRAPE),
  amber: schemeTheme(AMBER),
  graphite: schemeTheme(GRAPHITE),
};

/** The default theme, Forest, for any importer that hasn't picked a scheme yet. */
export const theme = SCHEME_THEMES.forest;
