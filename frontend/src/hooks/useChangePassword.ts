import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ChangePasswordPayload, OkResponse } from "../api/types";
import { apiFetch } from "../api/apiFetch";

const changePassword = (data: ChangePasswordPayload) =>
  apiFetch<OkResponse>("/change-password", {
    method: "POST",
    body: JSON.stringify(data),
  });

const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      queryClient.clear();
    },
  });
};

export default useChangePassword;
