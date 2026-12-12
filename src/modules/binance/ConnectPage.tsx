import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useLogout } from "../shared/session";
import { ConnectWalkthrough } from "./ConnectWalkthrough";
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
          <ConnectWalkthrough />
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
