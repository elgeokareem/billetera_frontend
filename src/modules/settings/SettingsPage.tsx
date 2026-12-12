import {
  Alert,
  Button,
  Divider,
  Group,
  Modal,
  Paper,
  PasswordInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import axios from "axios";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ConnectionCard } from "../binance/ConnectionCard";
import { getApiErrorKey } from "../shared/api-errors";
import { SchemePicker } from "../shared/components/SchemePicker";
import { useLogout } from "../shared/session";
import { useDeleteAccount } from "./hooks";

export function SettingsPage() {
  const { t } = useTranslation();
  const logout = useLogout();
  const deleteAccount = useDeleteAccount();
  const [deleteOpened, setDeleteOpened] = useState(false);
  const [password, setPassword] = useState("");

  // A 400 is the wrong-password answer; anything else is a normal API error.
  const wrongPassword =
    axios.isAxiosError(deleteAccount.error) &&
    deleteAccount.error.response?.status === 400;

  function closeDelete() {
    setDeleteOpened(false);
    setPassword("");
    deleteAccount.reset();
  }

  return (
    <>
      <Title order={1}>{t("nav.settings")}</Title>
      <Stack gap="lg" mt="xl" maw={640}>
        <ConnectionCard />
        <Paper bg="dark.6" radius="lg" p="xl">
          <Title order={2} size="h3">
            {t("settings.schemeTitle")}
          </Title>
          <SchemePicker />
        </Paper>
        <Paper bg="dark.6" radius="lg" p="xl">
          <Title order={2} size="h3">
            {t("settings.accountTitle")}
          </Title>
          <Button
            mt="lg"
            variant="default"
            loading={logout.isPending}
            onClick={() => logout.mutate()}
          >
            {t("auth.logout")}
          </Button>
          <Divider my="lg" />
          <Button
            variant="subtle"
            color="red"
            onClick={() => setDeleteOpened(true)}
          >
            {t("settings.deleteAccount.action")}
          </Button>
        </Paper>
      </Stack>

      <Modal
        opened={deleteOpened}
        onClose={closeDelete}
        title={t("settings.deleteAccount.title")}
        closeButtonProps={{
          "aria-label": t("common.close"),
          size: 44,
          iconSize: 18,
        }}
        centered
      >
        <Text size="sm">{t("settings.deleteAccount.body")}</Text>
        <PasswordInput
          label={t("settings.deleteAccount.password")}
          autoComplete="current-password"
          mt="md"
          value={password}
          onChange={(event) => setPassword(event.currentTarget.value)}
        />
        {deleteAccount.isError && (
          <Alert color="red" mt="md">
            {wrongPassword
              ? t("settings.deleteAccount.wrongPassword")
              : t(getApiErrorKey(deleteAccount.error))}
          </Alert>
        )}
        <Group justify="flex-end" gap="sm" mt="xl">
          <Button variant="default" onClick={closeDelete}>
            {t("settings.deleteAccount.cancel")}
          </Button>
          <Button
            color="red"
            loading={deleteAccount.isPending}
            disabled={password === ""}
            onClick={() => deleteAccount.mutate(password)}
          >
            {t("settings.deleteAccount.confirm")}
          </Button>
        </Group>
      </Modal>
    </>
  );
}
