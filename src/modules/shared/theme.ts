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

// Each scheme is a concept, not a hue rotation: surfaces in one family, the accent chosen as a counterpoint with a
// reason to pair (specs/2026-12-12-theme-schemes). Forest is the app's own identity and stays as it was.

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

// Ocean: the deep sea and its coral — cold abyssal petrol surfaces, a warm reef accent as the counterpoint.
const OCEAN_DARK: MantineColorsTuple = [
  "#E6F2F2",
  "#C3DBDE",
  "#97BEC5",
  "#63909B",
  "#2A5560",
  "#1A3B45",
  "#0F2830",
  "#0A1C22",
  "#071519",
  "#041014",
];

const OCEAN: Scheme = {
  dark: OCEAN_DARK,
  accent: "#FF8A64",
  ink: "#331106",
  chart: chartTones("#7FB6BF", "#4A7A85", "#DFEEF0", OCEAN_DARK),
};

// Grape: the wine cellar — warm aubergine and candlelit honey, an earthy wine rather than a saturated purple.
const GRAPE_DARK: MantineColorsTuple = [
  "#F5EDF0",
  "#DECBD3",
  "#BFA5B2",
  "#99798C",
  "#57324A",
  "#3D2033",
  "#251521",
  "#1A0F17",
  "#120A0F",
  "#0B0609",
];

const GRAPE: Scheme = {
  dark: GRAPE_DARK,
  accent: "#F2C052",
  ink: "#2A1B06",
  chart: chartTones("#C49AAE", "#8F6579", "#F2E4EA", GRAPE_DARK),
};

// Amber: fired clay and its cream glaze — terracotta surfaces with a deliberately pale accent, the boldest scheme.
const AMBER_DARK: MantineColorsTuple = [
  "#FAF0E8",
  "#EFDAC9",
  "#DCBBA0",
  "#C29272",
  "#71462F",
  "#523221",
  "#312015",
  "#22150E",
  "#160E09",
  "#0D0805",
];

const AMBER: Scheme = {
  dark: AMBER_DARK,
  accent: "#F2E5C2",
  ink: "#2B1C0C",
  chart: chartTones("#D6A685", "#A2714F", "#F6E7D6", AMBER_DARK),
};

// Graphite: carbon and rose quartz — machined cool surfaces with a mineral accent, the only cool-family scheme.
const GRAPHITE_DARK: MantineColorsTuple = [
  "#EEF1F3",
  "#D4DADE",
  "#B3BCC2",
  "#8C98A0",
  "#454E55",
  "#30383E",
  "#1D2327",
  "#14181B",
  "#0D1012",
  "#070A0B",
];

const GRAPHITE: Scheme = {
  dark: GRAPHITE_DARK,
  accent: "#E88DA8",
  ink: "#2A0F18",
  chart: chartTones("#9FAAB4", "#6B7883", "#E7EBEF", GRAPHITE_DARK),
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
