import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { OkResponse, UserCredentials } from "../api/types";
import { apiFetch } from "../api/apiFetch";

const login = (data: UserCredentials) =>
  apiFetch<OkResponse>("/login", {
    method: "POST",
    body: JSON.stringify(data),
  });

const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
};

export default useLogin;
