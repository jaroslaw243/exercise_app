import { type FC } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  CssBaseline,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import useLogin from "../hooks/useLogin";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

interface FormValues {
  email: string;
  password: string;
}

const LoginPage: FC = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      email: "jan.nowak@example.com",
      password: "password123",
    },
  });
  const {
    mutateAsync: login,
    isError: isLoginError,
    error: loginError,
    isPending: isLoginPending,
  } = useLogin();

  const onSubmit = async (data: FormValues) => {
    await login(data);
    reset();
    navigate("/");
  };

  return (
    <Container component="main" maxWidth="xs">
      <CssBaseline />

      <Box sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Avatar sx={{ mb: 1 }}>
              <LockOutlinedIcon />
            </Avatar>

            <Typography component="h1" variant="h5">
              Sign in
            </Typography>

            <Box
              component="form"
              onSubmit={handleSubmit(onSubmit)}
              sx={{ mt: 3, width: "100%" }}
            >
              <TextField
                label="Email"
                type="email"
                fullWidth
                autoComplete="email"
                margin="normal"
                error={!!errors.email}
                helperText={errors.email?.message}
                disabled={isSubmitting}
                {...register("email", {
                  required: "Email is required",
                })}
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                autoComplete="current-password"
                margin="normal"
                error={!!errors.password}
                helperText={errors.password?.message}
                disabled={isSubmitting}
                {...register("password", {
                  required: "Password is required",
                })}
              />

              {isLoginError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {loginError?.message ?? "Login failed"}
                </Alert>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, py: 1.25, borderRadius: 2 }}
                disabled={isLoginPending || isSubmitting}
              >
                {isSubmitting ? (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={18} />
                    Signing in…
                  </Box>
                ) : (
                  "Sign in"
                )}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default LoginPage;
