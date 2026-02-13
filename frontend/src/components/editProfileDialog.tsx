import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Stack,
} from "@mui/material";
import { useEffect, type FC } from "react";
import { useForm } from "react-hook-form";
import { ApiError } from "../api/apiFetch";
import useEditProfile from "../hooks/useEditProfile";
import useCurrentUser from "../hooks/useCurrentUser";

const MAX_NAME_LENGTH = 50;

interface FormValues {
  firstName: string;
  lastName: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

const EditProfileDialog: FC<Props> = ({ open, onClose }) => {
  const { data: userData, isLoading: isCurrentUserLoading } = useCurrentUser();
  const {
    mutateAsync: editProfile,
    isPending: isEditProfilePending,
    error: editProfileError,
  } = useEditProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<FormValues>();

  useEffect(() => {
    if (userData && !isCurrentUserLoading) {
      setValue("firstName", userData.user.firstName);
      setValue("lastName", userData.user.lastName);
    }
  }, [isCurrentUserLoading, setValue, userData]);

  const handleClose = () => {
    onClose();
  };

  const onSubmit = async (data: FormValues) => {
    await editProfile(data);

    handleClose();

    reset();
  };

  const apiMessage =
    editProfileError instanceof ApiError ? editProfileError.message : "";

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Edit profile</DialogTitle>

      <DialogContent>
        <Stack
          component="form"
          id="edit-profile-form"
          onSubmit={handleSubmit(onSubmit)}
          spacing={2}
          sx={{ mt: 1 }}
        >
          <TextField
            label="First name"
            autoComplete="first-name"
            error={!!errors.firstName}
            helperText={errors.firstName?.message}
            disabled={isSubmitting}
            {...register("firstName", {
              required: "First name is required",
              maxLength: {
                value: MAX_NAME_LENGTH,
                message: `First name cannot be longer than ${MAX_NAME_LENGTH} characters`,
              },
            })}
          />

          <TextField
            label="Last name"
            autoComplete="last-name"
            error={!!errors.lastName}
            helperText={errors.lastName?.message}
            disabled={isSubmitting}
            {...register("lastName", {
              required: "Last name is required",
              maxLength: {
                value: MAX_NAME_LENGTH,
                message: `Last name cannot be longer than ${MAX_NAME_LENGTH} characters`,
              },
            })}
          />

          {apiMessage && <Alert severity="error">{apiMessage}</Alert>}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          disabled={
            isSubmitting || isCurrentUserLoading || isEditProfilePending
          }
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={
            isSubmitting || isCurrentUserLoading || isEditProfilePending
          }
          type="submit"
          form="edit-profile-form"
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditProfileDialog;
