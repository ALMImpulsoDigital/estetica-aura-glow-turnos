import { AppBar, Button, IconButton, Toolbar, Typography } from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

export default function AdminHeader({ drawerWidth, onAbrirMenu }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function cerrarSesion() {
    await logout();
    navigate("/admin/login");
  }

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: "#FFFFFF",
        color: "#6B3F35",
        borderBottom: "1px solid #EEE2DC",
        width: {
          xs: "100%",
          md: `calc(100% - ${drawerWidth}px)`,
        },
        ml: {
          xs: 0,
          md: `${drawerWidth}px`,
        },
      }}
    >
      <Toolbar>
        <IconButton
          onClick={onAbrirMenu}
          sx={{
            display: {
              xs: "inline-flex",
              md: "none",
            },
            mr: 1,
            color: "#6B3F35",
          }}
        >
          <MenuRoundedIcon />
        </IconButton>

        <Typography
          variant="h5"
          sx={{
            flexGrow: 1,
            fontWeight: 600,
          }}
        >
          Aura Glow
        </Typography>

        <Button
          onClick={cerrarSesion}
          sx={{
            color: "#6B3F35",
            px: {
              xs: 1,
              sm: 2,
            },
            fontSize: {
              xs: "0.75rem",
              sm: "0.875rem",
            },
          }}
        >
          Cerrar sesión
        </Button>
      </Toolbar>
    </AppBar>
  );
}
