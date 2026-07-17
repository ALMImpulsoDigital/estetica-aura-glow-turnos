import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import {
  actualizarReserva,
  obtenerProfesionalesAdmin,
  obtenerReservas,
} from "../../services/adminService";

const ESTADOS = [
  "pendiente_pago",
  "confirmada",
  "realizada",
  "ausente",
  "cancelada",
  "vencida",
];

function nombreCompleto(persona) {
  return [persona?.nombre, persona?.apellido].filter(Boolean).join(" ");
}

export default function Reservas() {
  const [reservas, setReservas] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [fecha, setFecha] = useState("");
  const [estado, setEstado] = useState("");
  const [profesionalId, setProfesionalId] = useState("");
  const [seleccionada, setSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const [datosReservas, datosProfesionales] = await Promise.all([
        obtenerReservas({
          fechaDesde: fecha || undefined,
          fechaHasta: fecha || undefined,
          estado: estado || undefined,
          profesionalId: profesionalId || undefined,
        }),
        obtenerProfesionalesAdmin(),
      ]);

      setReservas(datosReservas);
      setProfesionales(datosProfesionales);
    } catch (errorCarga) {
      setError(errorCarga.message);
    } finally {
      setCargando(false);
    }
  }, [fecha, estado, profesionalId]);

  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      void cargar();
    }, 0);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [cargar]);

  async function guardarCambios() {
    try {
      setGuardando(true);
      setError("");

      await actualizarReserva(seleccionada.id, {
        estado: seleccionada.estado,
        observacionesInternas: seleccionada.observaciones_internas,
        motivoCancelacion: seleccionada.motivo_cancelacion,
      });

      setSeleccionada(null);
      await cargar();
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Box>
      <Typography variant="h3">Reservas</Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Consulta y actualiza el estado de los turnos.
      </Typography>

      <Paper sx={{ p: 2.5, mb: 3 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          <TextField
            label="Fecha"
            type="date"
            value={fecha}
            onChange={(event) => setFecha(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            select
            label="Estado"
            value={estado}
            onChange={(event) => setEstado(event.target.value)}
          >
            <MenuItem value="">Todos</MenuItem>

            {ESTADOS.map((item) => (
              <MenuItem key={item} value={item}>
                {item.replaceAll("_", " ")}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Profesional"
            value={profesionalId}
            onChange={(event) => setProfesionalId(event.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>

            {profesionales.map((profesional) => (
              <MenuItem key={profesional.id} value={profesional.id}>
                {nombreCompleto(profesional)}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {cargando ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : !reservas.length ? (
        <Paper sx={{ p: 4 }}>
          <Typography color="text.secondary">
            No se encontraron reservas.
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          {reservas.map((reserva) => (
            <Paper
              key={reserva.id}
              onClick={() => setSeleccionada({ ...reserva })}
              sx={{
                p: 2.5,
                cursor: "pointer",
                "&:hover": {
                  boxShadow: "0 12px 30px rgba(107, 63, 53, 0.12)",
                },
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "150px 1.2fr 1fr 1fr",
                  },
                  gap: 2,
                  alignItems: "center",
                }}
              >
                <Box>
                  <Typography fontWeight={700}>{reserva.fecha}</Typography>

                  <Typography>
                    {String(reserva.hora_inicio).slice(0, 5)}
                  </Typography>
                </Box>

                <Box>
                  <Typography fontWeight={700}>
                    {nombreCompleto(reserva.clientes)}
                  </Typography>

                  <Typography color="text.secondary">
                    {reserva.codigo}
                  </Typography>
                </Box>

                <Box>
                  <Typography>{reserva.servicios?.nombre}</Typography>

                  <Typography color="text.secondary">
                    {nombreCompleto(reserva.profesionales)}
                  </Typography>
                </Box>

                <Typography
                  sx={{
                    textTransform: "capitalize",
                    fontWeight: 700,
                  }}
                >
                  {reserva.estado.replaceAll("_", " ")}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      <Dialog
        open={Boolean(seleccionada)}
        onClose={() => setSeleccionada(null)}
        fullWidth
        maxWidth="sm"
      >
        {seleccionada && (
          <>
            <DialogTitle>Reserva {seleccionada.codigo}</DialogTitle>

            <DialogContent>
              <Typography fontWeight={700}>
                {nombreCompleto(seleccionada.clientes)}
              </Typography>

              <Typography color="text.secondary" sx={{ mb: 3 }}>
                {seleccionada.servicios?.nombre} —{" "}
                {nombreCompleto(seleccionada.profesionales)}
              </Typography>

              <TextField
                select
                label="Estado"
                value={seleccionada.estado}
                onChange={(event) =>
                  setSeleccionada((actual) => ({
                    ...actual,
                    estado: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              >
                {ESTADOS.map((item) => (
                  <MenuItem key={item} value={item}>
                    {item.replaceAll("_", " ")}
                  </MenuItem>
                ))}
              </TextField>

              {seleccionada.estado === "cancelada" && (
                <TextField
                  label="Motivo de cancelación"
                  value={seleccionada.motivo_cancelacion || ""}
                  onChange={(event) =>
                    setSeleccionada((actual) => ({
                      ...actual,
                      motivo_cancelacion: event.target.value,
                    }))
                  }
                  multiline
                  minRows={2}
                  sx={{ mb: 2 }}
                />
              )}

              <TextField
                label="Observaciones internas"
                value={seleccionada.observaciones_internas || ""}
                onChange={(event) =>
                  setSeleccionada((actual) => ({
                    ...actual,
                    observaciones_internas: event.target.value,
                  }))
                }
                multiline
                minRows={3}
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setSeleccionada(null)}>Cerrar</Button>

              <Button
                variant="contained"
                onClick={guardarCambios}
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar"}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
