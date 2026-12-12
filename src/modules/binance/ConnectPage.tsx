import { Box, Button, Group, Loader, Stack, Text } from "@mantine/core";
import {
  IconClipboardText,
  IconExternalLink,
  IconKey,
  IconToggleRight,
} from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useLogout } from "../shared/session";
import { ConnectIllustration } from "./ConnectIllustration";
import { CredentialsForm } from "./CredentialsForm";
import { useSyncBinanceData } from "./hooks";
import { binanceApiManagementUrl } from "./links";

export function ConnectPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const sync = useSyncBinanceData();
  const logout = useLogout();
  const [fetching, setFetching] = useState(false);

  // The key is saved by now. If the first sync fails, the key stays saved, and the dashboard's "no balance data yet"
  // prompt is where the user syncs again.
  const handleSaved = async () => {
    setFetching(true);
    await sync.mutateAsync().catch(() => undefined);
    await navigate({ to: "/dashboard" });
  };

  return (
    <PublicLayout
      title={t("binance.connect.title")}
      subtitle={t("binance.connect.subtitle")}
    >
      {fetching ? (
        <Stack align="center" gap="xs" py="xl" role="status">
          <Loader />
          <Text fw={600} mt="sm">
            {t("binance.connect.fetchingTitle")}
          </Text>
          <Text c="dimmed" size="sm" ta="center">
            {t("binance.connect.fetchingBody")}
          </Text>
        </Stack>
      ) : (
        <>
          <Box mb="lg">
            <ConnectIllustration />
          </Box>
          <Text fw={600}>{t("binance.connect.stepsTitle")}</Text>
          {/* Numbered by hand: app.css removes list markers from every li. The icons repeat the callouts' actions. */}
          <Stack gap="xs" mt="sm" mb="md">
            {[
              { Icon: IconKey, text: t("binance.connect.step1") },
              { Icon: IconToggleRight, text: t("binance.connect.step2") },
              { Icon: IconClipboardText, text: t("binance.connect.step3") },
            ].map(({ Icon, text }, index) => (
              <Group key={text} gap="xs" wrap="nowrap" align="flex-start">
                <Text fw={700} c="accent" size="sm" w={16} ta="right">
                  {index + 1}
                </Text>
                <Icon
                  size={18}
                  color="var(--mantine-color-accent-6)"
                  aria-hidden
                  style={{ flex: "0 0 auto", marginTop: 1 }}
                />
                <Text size="sm">{text}</Text>
              </Group>
            ))}
          </Stack>
          <Button
            component="a"
            href={binanceApiManagementUrl(i18n.language)}
            target="_blank"
            rel="noopener noreferrer"
            variant="default"
            fullWidth
            leftSection={<IconExternalLink size={18} aria-hidden />}
            mb="xl"
          >
            {t("binance.connect.openBinance")}
          </Button>
          <CredentialsForm
            submitLabel={t("binance.connect.submit")}
            onSaved={handleSaved}
          />
          <Group justify="center" mt="xl">
            <Button
              variant="subtle"
              size="sm"
              onClick={() => logout.mutate()}
            >
              {t("auth.logout")}
            </Button>
          </Group>
        </>
      )}
    </PublicLayout>
  );
}
