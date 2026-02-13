import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/apiFetch";
import type { Exercise } from "../api/types";

const useExercises = () => {
  return useQuery({
    queryKey: ["exercises"],
    queryFn: () => apiFetch<{ exercises: Array<Exercise> }>(`/exercises`),
  });
};

export default useExercises;
