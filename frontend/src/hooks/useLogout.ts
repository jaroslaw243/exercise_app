import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/apiFetch";
import type { OkResponse } from "../api/types";

const logout = () =>
  apiFetch<OkResponse>("/logout", {
    method: "POST",
  });

const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
    },
  });
};

export default useLogout;
