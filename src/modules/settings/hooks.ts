import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { syncCooldownStore } from "../binance/syncCooldown";
import { markSessionEnded } from "../shared/sessionEnd";

/**
 * Deletes the signed-in account after the backend checks the password, then clears everything cached for that account
 * and goes to the login page. The backend clears the session cookie.
 */
export function useDeleteAccount() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (password: string) =>
      axios.delete("/account", { data: { password } }),
    onSuccess: () => {
      // The next account on this browser starts clean.
      syncCooldownStore.getState().reset();
      queryClient.clear();
      markSessionEnded();
      toast.success(t("settings.deleteAccount.success"));
      navigate({ to: "/login" });
    },
  });
}
