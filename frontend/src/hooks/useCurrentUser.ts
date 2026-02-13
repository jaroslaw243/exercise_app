import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/apiFetch";
import type { User } from "../api/types";

const useCurrentUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: () => apiFetch<{ user: User }>("/whoami"),
  });
};

export default useCurrentUser;
