import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import { obtenerResumenDashboard } from "../../services/adminService";

function formatearDinero(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}

function nombreCompleto(persona) {
  return [persona?.nombre, persona?.apellido].filter(Boolean).join(" ");
}

export default function Dashboard() {
  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        setCargando(true);
        setError("");
        setResumen(await obtenerResumenDashboard());
      } catch (errorCarga) {
        setError(errorCarga.message);
      } finally {
        setCargando(false);
      }
    }

    cargar();
  }, []);

  const proximoTurno = useMemo(() => {
    if (!resumen?.reservasHoy) return null;

    const ahora = new Date();

    return resumen.reservasHoy.find(
      (reserva) =>
        new Date(reserva.fecha_hora_inicio) >= ahora &&
        !["cancelada", "vencida"].includes(reserva.estado),
    );
  }, [resumen]);

  if (cargando) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h3">Dashboard</Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Resumen diario de turnos y pagos de Aura Glow.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(3, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Paper sx={{ p: 3 }}>
          <Typography color="text.secondary">Turnos de hoy</Typography>

          <Typography variant="h4" sx={{ mt: 1 }}>
            {resumen?.reservasHoy.length ?? 0}
          </Typography>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography color="text.secondary">Pendientes de pago</Typography>

          <Typography variant="h4" sx={{ mt: 1 }}>
            {resumen?.pendientesPago ?? 0}
          </Typography>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography color="text.secondary">Pagos aprobados hoy</Typography>

          <Typography variant="h4" sx={{ mt: 1 }}>
            {formatearDinero(resumen?.pagosHoy ?? 0)}
          </Typography>
        </Paper>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "2fr 1fr",
          },
          gap: 2,
        }}
      >
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            Turnos de hoy
          </Typography>

          {!resumen?.reservasHoy.length ? (
            <Typography color="text.secondary">
              No hay turnos programados para hoy.
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {resumen.reservasHoy.map((reserva) => (
                <Box
                  key={reserva.id}
                  sx={{
                    p: 2,
                    border: "1px solid #EADFDA",
                    borderRadius: 2,
                  }}
                >
                  <Typography fontWeight={700}>
                    {String(reserva.hora_inicio).slice(0, 5)} ·{" "}
                    {reserva.servicios?.nombre}
                  </Typography>

                  <Typography color="text.secondary">
                    {nombreCompleto(reserva.clientes)} —{" "}
                    {nombreCompleto(reserva.profesionales)}
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.5,
                      fontSize: "0.82rem",
                      textTransform: "capitalize",
                    }}
                  >
                    {reserva.estado.replaceAll("_", " ")}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h5">Próximo turno</Typography>

          {proximoTurno ? (
            <Box sx={{ mt: 3 }}>
              <Typography variant="h3">
                {String(proximoTurno.hora_inicio).slice(0, 5)}
              </Typography>

              <Typography fontWeight={700} sx={{ mt: 1 }}>
                {proximoTurno.servicios?.nombre}
              </Typography>

              <Typography color="text.secondary">
                {nombreCompleto(proximoTurno.clientes)}
              </Typography>
            </Box>
          ) : (
            <Typography color="text.secondary" sx={{ mt: 2 }}>
              No quedan turnos para hoy.
            </Typography>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
