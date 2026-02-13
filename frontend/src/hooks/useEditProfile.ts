import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { EditProfilePayload, OkResponse } from "../api/types";
import { apiFetch } from "../api/apiFetch";

const editProfile = (data: EditProfilePayload) =>
  apiFetch<OkResponse>("/edit-profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });

const useEditProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
};

export default useEditProfile;
