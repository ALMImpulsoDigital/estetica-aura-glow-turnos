import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import { NavLink } from "react-router-dom";

const menu = [
  { texto: "Dashboard", ruta: "/admin" },
  { texto: "Agenda", ruta: "/admin/agenda" },
  { texto: "Reservas", ruta: "/admin/reservas" },
  { texto: "Clientes", ruta: "/admin/clientes" },
  { texto: "Servicios", ruta: "/admin/servicios" },
  { texto: "Profesionales", ruta: "/admin/profesionales" },
  { texto: "Pagos", ruta: "/admin/pagos" },
];

function ContenidoSidebar({ onCerrarMenu }) {
  return (
    <>
      <Toolbar />

      <Box sx={{ px: 3, py: 2 }}>
        <Typography
          variant="h5"
          sx={{
            color: "#6B3F35",
            fontWeight: 600,
          }}
        >
          Aura Glow
        </Typography>

        <Typography
          sx={{
            mt: 0.5,
            color: "#9A8178",
            fontSize: "0.8rem",
          }}
        >
          Panel administrativo
        </Typography>
      </Box>

      <List sx={{ px: 1.5 }}>
        {menu.map((item) => (
          <ListItemButton
            key={item.ruta}
            component={NavLink}
            to={item.ruta}
            end={item.ruta === "/admin"}
            onClick={onCerrarMenu}
            sx={{
              mb: 0.5,
              borderRadius: 2,
              color: "#6B3F35",

              "&.active": {
                bgcolor: "#F4E5DF",
                color: "#9E5F50",

                "& .MuiListItemText-primary": {
                  fontWeight: 700,
                },
              },

              "&:hover": {
                bgcolor: "#FAF3F1",
              },
            }}
          >
            <ListItemText primary={item.texto} />
          </ListItemButton>
        ))}
      </List>
    </>
  );
}

export default function AdminSidebar({
  drawerWidth,
  menuAbierto,
  onCerrarMenu,
}) {
  return (
    <Box
      component="nav"
      sx={{
        width: {
          md: drawerWidth,
        },
        flexShrink: {
          md: 0,
        },
      }}
    >
      <Drawer
        variant="temporary"
        open={menuAbierto}
        onClose={onCerrarMenu}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: {
            xs: "block",
            md: "none",
          },

          "& .MuiDrawer-paper": {
            width: drawerWidth,
            bgcolor: "#FFFFFF",
          },
        }}
      >
        <ContenidoSidebar onCerrarMenu={onCerrarMenu} />
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: {
            xs: "none",
            md: "block",
          },

          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            bgcolor: "#FFFFFF",
            borderRight: "1px solid #EEE2DC",
          },
        }}
      >
        <ContenidoSidebar />
      </Drawer>
    </Box>
  );
}
