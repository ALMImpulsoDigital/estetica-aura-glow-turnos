import { useState } from "react";
import { Box, Toolbar } from "@mui/material";
import { Outlet } from "react-router-dom";

import AdminHeader from "../components/admin/AdminHeader";
import AdminSidebar from "../components/admin/AdminSidebar";

const drawerWidth = 250;

export default function AdminLayout() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  function abrirMenu() {
    setMenuAbierto(true);
  }

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#FFF9F6",
      }}
    >
      <AdminHeader drawerWidth={drawerWidth} onAbrirMenu={abrirMenu} />

      <AdminSidebar
        drawerWidth={drawerWidth}
        menuAbierto={menuAbierto}
        onCerrarMenu={cerrarMenu}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: {
            xs: "100%",
            md: `calc(100% - ${drawerWidth}px)`,
          },
          minWidth: 0,
          p: {
            xs: 2,
            sm: 3,
            md: 4,
          },
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
