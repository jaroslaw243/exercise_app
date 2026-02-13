import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { OkResponse } from "../api/types";
import { apiFetch } from "../api/apiFetch";

const startExercise = (id?: string) =>
  apiFetch<OkResponse>(`/exercises/${id}/start`, {
    method: "POST",
  });

const useStartExercise = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: startExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercises"] });
    },
  });
};

export default useStartExercise;
