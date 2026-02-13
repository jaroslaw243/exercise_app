import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/apiFetch";
import type { Exercise } from "../api/types";

const useExercise = (id?: string) => {
  return useQuery({
    queryKey: ["exercises", id],
    queryFn: () => apiFetch<{ exercise: Exercise }>(`/exercises/${id}`),
    enabled: !!id,
  });
};

export default useExercise;
