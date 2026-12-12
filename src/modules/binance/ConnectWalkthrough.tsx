import { Accordion, Box, Group, Stack, Text } from "@mantine/core";
import {
  IconClipboardText,
  IconKey,
  IconMenu2,
  IconPlus,
  IconToggleRight,
  IconUserCircle,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import {
  AccountMenuMock,
  ApiManagementMock,
  CreateApiMock,
  KeysMock,
  ProfileMenuMock,
  RestrictionsMock,
} from "./ConnectMocks";

/** The six-step Binance walkthrough, one mock screen per step. */
export function ConnectWalkthrough() {
  const { t } = useTranslation();
  const steps = [
    {
      icon: IconUserCircle,
      title: t("binance.connect.step1.title"),
      body: t("binance.connect.step1.body"),
      Mock: ProfileMenuMock,
    },
    {
      icon: IconMenu2,
      title: t("binance.connect.step2.title"),
      body: t("binance.connect.step2.body"),
      Mock: AccountMenuMock,
    },
    {
      icon: IconPlus,
      title: t("binance.connect.step3.title"),
      body: t("binance.connect.step3.body"),
      Mock: ApiManagementMock,
    },
    {
      icon: IconKey,
      title: t("binance.connect.step4.title"),
      body: t("binance.connect.step4.body"),
      Mock: CreateApiMock,
    },
    {
      icon: IconToggleRight,
      title: t("binance.connect.step5.title"),
      body: t("binance.connect.step5.body"),
      Mock: RestrictionsMock,
    },
    {
      icon: IconClipboardText,
      title: t("binance.connect.step6.title"),
      body: t("binance.connect.step6.body"),
      Mock: KeysMock,
    },
  ];

  return (
    <Stack gap="sm" mb="md">
      <Text fw={600}>{t("binance.connect.stepsTitle")}</Text>
      <Accordion
        variant="separated"
        radius="md"
        defaultValue="step-1"
        chevronPosition="right"
        styles={{
          item: {
            backgroundColor: "var(--mantine-color-dark-7)",
            borderColor: "var(--mantine-color-dark-5)",
          },
          control: { paddingTop: 12, paddingBottom: 12 },
          label: { padding: 0 },
          panel: { padding: "4px 12px 12px" },
        }}
      >
        {steps.map(({ icon: Icon, title, body, Mock }, index) => (
          <Accordion.Item key={title} value={`step-${index + 1}`}>
            <Accordion.Control>
              <Group gap="sm" wrap="nowrap">
                <Text fw={700} c="accent" size="sm" w={16} ta="right">
                  {index + 1}
                </Text>
                <Icon
                  size={18}
                  color="var(--mantine-color-accent-6)"
                  aria-hidden
                  style={{ flex: "0 0 auto" }}
                />
                <Text size="sm" fw={600}>
                  {title}
                </Text>
              </Group>
            </Accordion.Control>
            <Accordion.Panel>
              <Text size="sm" c="dimmed">
                {body}
              </Text>
              <Box mt="sm">
                <Mock />
              </Box>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </Stack>
  );
}
