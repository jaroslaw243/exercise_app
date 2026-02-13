import {
  AppBar,
  Box,
  CircularProgress,
  Container,
  CssBaseline,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from "@mui/material";
import { useState, type FC, type PropsWithChildren } from "react";
import AccountCircle from "@mui/icons-material/AccountCircle";
import useLogout from "../hooks/useLogout";
import { useNavigate } from "react-router-dom";
import ChangePasswordDialog from "./changePasswordDialog";
import useCurrentUser from "../hooks/useCurrentUser";
import EditProfileDialog from "./editProfileDialog";

const AppLayout: FC<PropsWithChildren> = ({ children }) => {
  const navigate = useNavigate();
  const { data: userData, isLoading: isUserLoading } = useCurrentUser();
  const { mutateAsync: logout, isPending: isLogoutPending } = useLogout();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  if (isUserLoading) {
    return <CircularProgress />;
  }

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Exercise App
          </Typography>

          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleMenu}
            color="inherit"
          >
            <AccountCircle />
          </IconButton>
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            keepMounted
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            {userData && (
              <MenuItem>{`Hi, ${userData.user.firstName} ${userData.user.lastName}!`}</MenuItem>
            )}
            <Divider />
            <MenuItem
              onClick={() => {
                setEditProfileOpen(true);

                handleClose();
              }}
            >
              Edit profile
            </MenuItem>
            <MenuItem
              onClick={() => {
                setChangePasswordOpen(true);

                handleClose();
              }}
            >
              Change password
            </MenuItem>
            <MenuItem
              disabled={isLogoutPending}
              onClick={async () => {
                await logout();

                handleClose();

                navigate("/login");
              }}
            >
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Container component="main" sx={{ py: 4 }}>
        <CssBaseline />
        {children}
      </Container>

      <ChangePasswordDialog
        open={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />

      <EditProfileDialog
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
      />
    </Box>
  );
};

export default AppLayout;
