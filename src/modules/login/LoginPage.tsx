import { Link, useRouter, useSearch } from "@tanstack/react-router";
import { Alert, PasswordInput, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { getApiErrorKey } from "../shared/api-errors";
import { PrimaryButton } from "../shared/components/Buttons";
import { PublicLayout } from "../shared/components/PublicLayout";
import i18n from "../shared/i18n";
import { safeRedirect } from "../shared/session";

export function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { redirect: redirectTo } = useSearch({ from: "/login" });

  const form = useForm({
    initialValues: { identifier: "", password: "" },
    validate: {
      identifier: (value) =>
        value.trim() ? null : i18n.t("auth.identifierRequired"),
      password: (value) => (value ? null : i18n.t("auth.passwordRequired")),
    },
  });

  const mutation = useMutation({
    mutationFn: (values: typeof form.values) =>
      // The API keeps the email field for the deployed frontend; its value is the email or the username.
      axios.post("/auth/login", {
        email: values.identifier,
        password: values.password,
      }),
    onSuccess: () => {
      toast.success(t("auth.loginSuccess"));
      // Nothing from an earlier session may show in this one.
      queryClient.clear();
      router.history.push(safeRedirect(redirectTo));
    },
  });

  return (
    <PublicLayout
      homeLink
      title={t("auth.loginTitle")}
      subtitle={
        <>
          {t("auth.loginSubtitle")}{" "}
          <Link to="/register">{t("auth.loginLink")}</Link>
        </>
      }
    >
      <form onSubmit={form.onSubmit((values) => mutation.mutate(values))}>
        <TextInput
          label={t("auth.identifier")}
          placeholder={t("auth.identifierPlaceholder")}
          autoComplete="username"
          {...form.getInputProps("identifier")}
        />
        <PasswordInput
          label={t("auth.password")}
          placeholder={t("auth.passwordPlaceholder")}
          autoComplete="current-password"
          mt="md"
          {...form.getInputProps("password")}
        />
        {mutation.isError && (
          <Alert color="red" mt="md">
            {t(getApiErrorKey(mutation.error))}
          </Alert>
        )}
        <PrimaryButton
          type="submit"
          fullWidth
          mt="xl"
          loading={mutation.isPending}
        >
          {t("auth.loginSubmit")}
        </PrimaryButton>
      </form>
    </PublicLayout>
  );
}
