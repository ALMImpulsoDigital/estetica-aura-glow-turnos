import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import { obtenerPagosAdmin } from "../../services/adminService";

function nombreCompleto(persona) {
  return [persona?.nombre, persona?.apellido].filter(Boolean).join(" ");
}

function formatearDinero(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(valor);
}

function formatearFecha(valor) {
  if (!valor) return "—";

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(valor));
}

export default function Pagos() {
  const [pagos, setPagos] = useState([]);
  const [estado, setEstado] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        setCargando(true);
        setError("");
        setPagos(await obtenerPagosAdmin());
      } catch (errorCarga) {
        setError(errorCarga.message);
      } finally {
        setCargando(false);
      }
    }

    cargar();
  }, []);

  const pagosFiltrados = useMemo(() => {
    if (!estado) return pagos;

    return pagos.filter((pago) => pago.estado === estado);
  }, [pagos, estado]);

  return (
    <Box>
      <Typography variant="h3">Pagos</Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Pagos internos asociados a las reservas.
      </Typography>

      <TextField
        select
        label="Estado"
        value={estado}
        onChange={(event) => setEstado(event.target.value)}
        sx={{ maxWidth: 280, mb: 3 }}
      >
        <MenuItem value="">Todos</MenuItem>
        <MenuItem value="pendiente">Pendiente</MenuItem>
        <MenuItem value="aprobado">Aprobado</MenuItem>
        <MenuItem value="rechazado">Rechazado</MenuItem>
        <MenuItem value="cancelado">Cancelado</MenuItem>
      </TextField>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {cargando ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          {pagosFiltrados.map((pago) => (
            <Paper
              key={pago.id}
              sx={{
                p: 2.5,

                bgcolor:
                  pago.estado === "aprobado"
                    ? "#E8F5E9"
                    : pago.estado === "pendiente"
                      ? "#FFF8E1"
                      : pago.estado === "rechazado" ||
                          pago.estado === "cancelado"
                        ? "#FFEBEE"
                        : "background.paper",

                border:
                  pago.estado === "aprobado"
                    ? "1px solid #81C784"
                    : pago.estado === "pendiente"
                      ? "1px solid #FFD54F"
                      : pago.estado === "rechazado" ||
                          pago.estado === "cancelado"
                        ? "1px solid #E57373"
                        : "1px solid #EADFDA",

                transition: "0.2s",

                "&:hover": {
                  boxShadow: "0 8px 22px rgba(0,0,0,0.08)",
                },
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "1.2fr 1fr 140px 160px",
                  },
                  gap: 2,
                }}
              >
                <Box>
                  <Typography fontWeight={700}>
                    {nombreCompleto(pago.reservas?.clientes) ||
                      "Cliente no disponible"}
                  </Typography>

                  <Typography color="text.secondary">
                    Reserva {pago.reservas?.codigo}
                  </Typography>
                </Box>

                <Box>
                  <Typography>{pago.reservas?.servicios?.nombre}</Typography>

                  <Typography color="text.secondary">
                    {formatearFecha(pago.fecha_aprobacion || pago.created_at)}
                  </Typography>
                </Box>

                <Typography
                  sx={{
                    textTransform: "capitalize",
                    fontWeight: 700,
                  }}
                >
                  {pago.estado}
                </Typography>

                <Typography fontWeight={700}>
                  {formatearDinero(pago.monto)}
                </Typography>
              </Box>

              {pago.detalle_estado && (
                <Typography
                  color="text.secondary"
                  sx={{ mt: 2, fontSize: "0.85rem" }}
                >
                  {pago.detalle_estado}
                </Typography>
              )}
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
}
