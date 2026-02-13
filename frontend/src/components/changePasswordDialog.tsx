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
import { type FC } from "react";
import { useForm } from "react-hook-form";
import { ApiError } from "../api/apiFetch";
import useChangePassword from "../hooks/useChangePassword";
import { useNavigate } from "react-router-dom";

interface FormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

const ChangePasswordDialog: FC<Props> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const {
    mutateAsync: changePassword,
    isPending: isChangePasswordPending,
    error: changePasswordError,
  } = useChangePassword();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (data: FormValues) => {
    await changePassword(data);

    handleClose();

    navigate("/login");
  };

  const apiMessage =
    changePasswordError instanceof ApiError ? changePasswordError.message : "";

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Change password</DialogTitle>

      <DialogContent>
        <Stack
          component="form"
          id="change-password-form"
          onSubmit={handleSubmit(onSubmit)}
          spacing={2}
          sx={{ mt: 1 }}
        >
          <TextField
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={!!errors.currentPassword}
            helperText={errors.currentPassword?.message}
            disabled={isSubmitting}
            {...register("currentPassword", {
              required: "Current password is required",
            })}
          />

          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            error={!!errors.newPassword}
            helperText={errors.newPassword?.message}
            disabled={isSubmitting}
            {...register("newPassword", {
              required: "New password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
            })}
          />

          <TextField
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
            disabled={isSubmitting}
            {...register("confirmPassword", {
              required: "Please confirm the new password",
              validate: (value, values) =>
                value === values.newPassword || "Passwords do not match",
            })}
          />

          {apiMessage && <Alert severity="error">{apiMessage}</Alert>}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          disabled={isSubmitting || isChangePasswordPending}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={isSubmitting || isChangePasswordPending}
          type="submit"
          form="change-password-form"
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChangePasswordDialog;
