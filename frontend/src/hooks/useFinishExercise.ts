import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { OkResponse } from "../api/types";
import { apiFetch } from "../api/apiFetch";

const finishExercise = (id?: string) =>
  apiFetch<OkResponse>(`/exercises/${id}/finish`, {
    method: "POST",
  });

const useFinishExercise = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: finishExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercises"] });
    },
  });
};

export default useFinishExercise;
