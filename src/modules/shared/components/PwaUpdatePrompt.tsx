import { Button, Paper, Text } from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { registerSW } from "virtual:pwa-register";

/**
 * The service-worker update prompt. registerSW watches for a waiting worker, and when a deploy
 * leaves a new shell ready the banner offers the reload that activates it. Until then the
 * running version keeps working, and offline-ready stays silent. In dev the register is a stub,
 * so nothing shows there.
 */
export function PwaUpdatePrompt() {
  const { t } = useTranslation();
  const [reload, setReload] = useState<(() => void) | null>(null);

  useEffect(() => {
    const updateSW = registerSW({
      onNeedRefresh() {
        setReload(() => () => void updateSW(true));
      },
    });
  }, []);

  if (reload === null) {
    return null;
  }

  return (
    <Paper
      shadow="md"
      radius="md"
      p="sm"
      pos="fixed"
      bottom={16}
      left="50%"
      maw={320}
      style={{ transform: "translateX(-50%)", zIndex: 200 }}
    >
      <Text size="sm">{t("common.pwaUpdate")}</Text>
      <Button size="xs" mt="xs" fullWidth onClick={() => reload()}>
        {t("common.pwaReload")}
      </Button>
    </Paper>
  );
}
