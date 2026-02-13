import type { FC, PropsWithChildren } from "react";
import useCurrentUser from "../hooks/useCurrentUser";
import { Navigate, useLocation } from "react-router-dom";
import { CircularProgress } from "@mui/material";

const AuthWrapper: FC<PropsWithChildren> = ({ children }) => {
  const { data: user, isError, isLoading } = useCurrentUser();
  const location = useLocation();

  if (isLoading) {
    return <CircularProgress />;
  }

  if ((!user || isError) && location.pathname !== "/login") {
    return <Navigate to="/login" />;
  }

  return children;
};

export default AuthWrapper;
