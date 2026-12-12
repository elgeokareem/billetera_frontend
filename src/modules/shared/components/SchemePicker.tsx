import { Group, Text, UnstyledButton } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { SCHEMES, SCHEME_NAMES } from "../theme";
import { schemeChoiceStore, useSchemeChoice } from "../themeChoice";

/**
 * The scheme picker of Settings: one 44px target per scheme, its accent as a dot on its own page color, the active one
 * outlined in accent. Picking applies at once, through the store RootLayout reads.
 */
export function SchemePicker() {
  const { t } = useTranslation();
  const chosen = useSchemeChoice();

  return (
    <Group gap="sm" mt="lg">
      {SCHEME_NAMES.map((name) => {
        const scheme = SCHEMES[name];
        const active = chosen === name;
        return (
          <UnstyledButton
            key={name}
            aria-pressed={active}
            aria-label={t(`themes.${name}`)}
            onClick={() => schemeChoiceStore.getState().set(name)}
            style={{
              minHeight: 44,
              display: "flex",
              alignItems: "center",
              gap: 8,
              paddingInline: 12,
              borderRadius: "var(--mantine-radius-md)",
              border: `1px solid var(--mantine-color-${active ? "accent" : "dark"}-4)`,
              background: scheme.dark[7],
            }}
          >
            <span
              aria-hidden
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: scheme.accent,
                boxShadow: `0 0 0 2px ${scheme.dark[6]}`,
              }}
            />
            <Text fz="sm" style={{ color: scheme.dark[0] }}>
              {t(`themes.${name}`)}
            </Text>
          </UnstyledButton>
        );
      })}
    </Group>
  );
}
