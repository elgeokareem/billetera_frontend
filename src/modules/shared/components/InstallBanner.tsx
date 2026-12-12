import { ActionIcon, Button, Group, Paper, Text } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Chrome's install offer, the shape the DOM lib doesn't type: prompt() opens Chrome's native dialog on the user's
 * click, and userChoice says how it ended.
 */
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED_KEY = "billetera.installPrompt.dismissed";

/** The saved dismissal, so a closed banner never nags again. The browser menu remains the permanent path. */
function wasDismissed() {
  try {
    return localStorage.getItem(DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    localStorage.setItem(DISMISSED_KEY, "true");
  } catch {
    // The choice just won't survive a reload.
  }
}

/** Whether the app is running as an installed copy, in which case an install offer is never wanted. */
function isStandalone() {
  return window.matchMedia?.("(display-mode: standalone)").matches ?? false;
}

/**
 * The in-app install offer. Chrome and Edge fire beforeinstallprompt once they're ready to install, and capturing it
 * also stops their own mini-infobar, so the offer is ours to make on our own timing. The event never fires in Safari,
 * for an already-installed app, or soon after a dismissal, so the banner follows it and appears nowhere else.
 */
export function InstallBanner() {
  const { t } = useTranslation();
  const [offer, setOffer] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      if (!isStandalone() && !wasDismissed()) {
        setOffer(event as InstallPromptEvent);
      }
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  }, []);

  if (offer === null) {
    return null;
  }

  async function install() {
    const chosen = offer;
    if (chosen === null) {
      return;
    }
    setOffer(null);
    await chosen.prompt();
    // Either outcome is Chrome's own choice; with accepted it stops firing for an installed app, and with dismissed
    // it comes back only after Chrome's own cooldown, when the banner shows again.
    await chosen.userChoice;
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
      <Group gap="xs" justify="space-between" wrap="nowrap">
        <Text fz="sm" fw={600} style={{ flex: 1, minWidth: 0 }}>
          {t("common.installTitle")}
        </Text>
        <ActionIcon
          variant="subtle"
          color="gray"
          aria-label={t("common.close")}
          onClick={() => {
            rememberDismissal();
            setOffer(null);
          }}
        >
          <IconX size={18} aria-hidden />
        </ActionIcon>
      </Group>
      <Button size="xs" mt="xs" fullWidth onClick={() => void install()}>
        {t("common.installAction")}
      </Button>
    </Paper>
  );
}
