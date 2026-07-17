import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";

import {
  cambiarEstadoBloqueoAgenda,
  eliminarBloqueoAgenda,
  guardarBloqueoAgenda,
  obtenerBloqueosAgenda,
  obtenerProfesionalesAdmin,
  obtenerReservas,
} from "../../services/adminService";

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function nombreCompleto(persona) {
  return [persona?.nombre, persona?.apellido].filter(Boolean).join(" ");
}

function cortarHora(hora) {
  return String(hora || "").slice(0, 5);
}

function fechaHoraLocal(fecha, hora = "09:00") {
  return `${fecha}T${hora}`;
}

function convertirParaInput(fechaHora) {
  if (!fechaHora) return "";

  const fecha = new Date(fechaHora);

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  const horas = String(fecha.getHours()).padStart(2, "0");
  const minutos = String(fecha.getMinutes()).padStart(2, "0");

  return `${anio}-${mes}-${dia}T${horas}:${minutos}`;
}

function formatearFechaHora(valor) {
  if (!valor) return "—";

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(valor));
}

const BLOQUEO_VACIO = {
  id: null,
  profesional_id: "",
  fecha_hora_desde: "",
  fecha_hora_hasta: "",
  tipo: "otro",
  motivo: "",
  activo: true,
};

export default function Agenda() {
  const [tab, setTab] = useState(0);

  const [fecha, setFecha] = useState(hoyISO());
  const [profesionalId, setProfesionalId] = useState("");

  const [profesionales, setProfesionales] = useState([]);

  const [reservas, setReservas] = useState([]);
  const [bloqueos, setBloqueos] = useState([]);

  const [bloqueoEditado, setBloqueoEditado] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const cargarProfesionales = useCallback(async () => {
    try {
      const datos = await obtenerProfesionalesAdmin();

      setProfesionales(datos);
    } catch (errorCarga) {
      setError(errorCarga.message);
    }
  }, []);

  const cargarAgenda = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await obtenerReservas({
        fechaDesde: fecha,
        fechaHasta: fecha,
        profesionalId: profesionalId || undefined,
      });

      setReservas(datos);
    } catch (errorCarga) {
      setError(errorCarga.message);
    } finally {
      setCargando(false);
    }
  }, [fecha, profesionalId]);

  const cargarBloqueos = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const fechaDesde = `${fecha}T00:00:00`;

      const fechaHasta = `${fecha}T23:59:59.999`;

      const datos = await obtenerBloqueosAgenda({
        fechaDesde,
        fechaHasta,
      });

      setBloqueos(datos);
    } catch (errorCarga) {
      setError(errorCarga.message);
    } finally {
      setCargando(false);
    }
  }, [fecha]);

  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      void cargarProfesionales();
    }, 0);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [cargarProfesionales]);

  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      if (tab === 0) {
        void cargarAgenda();
      } else {
        void cargarBloqueos();
      }
    }, 0);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [tab, cargarAgenda, cargarBloqueos]);

  function nuevoBloqueo() {
    setBloqueoEditado({
      ...BLOQUEO_VACIO,
      fecha_hora_desde: fechaHoraLocal(fecha, "09:00"),
      fecha_hora_hasta: fechaHoraLocal(fecha, "10:00"),
    });
  }

  function editarBloqueo(bloqueo) {
    setBloqueoEditado({
      ...bloqueo,
      profesional_id: bloqueo.profesional_id || "",
      fecha_hora_desde: convertirParaInput(bloqueo.fecha_hora_desde),
      fecha_hora_hasta: convertirParaInput(bloqueo.fecha_hora_hasta),
    });
  }

  async function guardarBloqueoActual() {
    if (!bloqueoEditado.fecha_hora_desde || !bloqueoEditado.fecha_hora_hasta) {
      setError("Completá el inicio y la finalización del bloqueo.");
      return;
    }

    const desde = new Date(bloqueoEditado.fecha_hora_desde);

    const hasta = new Date(bloqueoEditado.fecha_hora_hasta);

    if (hasta <= desde) {
      setError("La finalización debe ser posterior al inicio.");
      return;
    }

    if (!bloqueoEditado.tipo.trim()) {
      setError("El tipo de bloqueo es obligatorio.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      await guardarBloqueoAgenda({
        ...bloqueoEditado,
        fecha_hora_desde: desde.toISOString(),
        fecha_hora_hasta: hasta.toISOString(),
      });

      setBloqueoEditado(null);
      await cargarBloqueos();
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  async function alternarBloqueo(bloqueo) {
    try {
      setError("");

      await cambiarEstadoBloqueoAgenda(bloqueo.id, !bloqueo.activo);

      await cargarBloqueos();
    } catch (errorCambio) {
      setError(errorCambio.message);
    }
  }

  async function eliminarBloqueo(bloqueoId) {
    const confirmar = window.confirm(
      "¿Querés eliminar este bloqueo de agenda?",
    );

    if (!confirmar) return;

    try {
      setError("");

      await eliminarBloqueoAgenda(bloqueoId);

      await cargarBloqueos();
    } catch (errorEliminacion) {
      setError(errorEliminacion.message);
    }
  }

  return (
    <Box>
      <Typography variant="h3">Agenda</Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        Turnos y bloqueos de disponibilidad.
      </Typography>

      <Tabs
        value={tab}
        onChange={(_event, nuevoValor) => setTab(nuevoValor)}
        sx={{ mb: 3 }}
      >
        <Tab label="Turnos" />
        <Tab label="Bloqueos" />
      </Tabs>

      <Paper sx={{ p: 2.5, mb: 3 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm:
                tab === 0 ? "repeat(2, minmax(0, 260px))" : "minmax(0, 260px)",
            },
            gap: 2,
          }}
        >
          <TextField
            label="Fecha"
            type="date"
            value={fecha}
            onChange={(event) => setFecha(event.target.value)}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
          />

          {tab === 0 && (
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
          )}
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" onClose={() => setError("")} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {tab === 0 ? (
        <>
          {cargando ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                py: 8,
              }}
            >
              <CircularProgress />
            </Box>
          ) : !reservas.length ? (
            <Paper sx={{ p: 4 }}>
              <Typography color="text.secondary">
                No hay turnos para la fecha seleccionada.
              </Typography>
            </Paper>
          ) : (
            <Box
              sx={{
                display: "grid",
                gap: 1.5,
              }}
            >
              {reservas.map((reserva) => (
                <Paper
                  key={reserva.id}
                  sx={{
                    p: 2.5,
                    borderLeft: `5px solid ${
                      reserva.profesionales?.color_agenda || "#C98272"
                    }`,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: {
                        xs: "column",
                        sm: "row",
                      },
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography variant="h5">
                        {cortarHora(reserva.hora_inicio)} a{" "}
                        {cortarHora(reserva.hora_fin)}
                      </Typography>

                      <Typography fontWeight={700}>
                        {reserva.servicios?.nombre}
                      </Typography>

                      <Typography color="text.secondary">
                        {nombreCompleto(reserva.clientes)}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        textAlign: {
                          sm: "right",
                        },
                      }}
                    >
                      <Typography>
                        {nombreCompleto(reserva.profesionales)}
                      </Typography>

                      <Typography
                        sx={{
                          textTransform: "capitalize",
                          color: "text.secondary",
                        }}
                      >
                        {reserva.estado.replaceAll("_", " ")}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </>
      ) : (
        <>
          <Button variant="contained" onClick={nuevoBloqueo} sx={{ mb: 3 }}>
            Nuevo bloqueo
          </Button>

          {cargando ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                py: 8,
              }}
            >
              <CircularProgress />
            </Box>
          ) : !bloqueos.length ? (
            <Paper sx={{ p: 4 }}>
              <Typography color="text.secondary">
                No hay bloqueos para la fecha seleccionada.
              </Typography>
            </Paper>
          ) : (
            <Box
              sx={{
                display: "grid",
                gap: 1.5,
              }}
            >
              {bloqueos.map((bloqueo) => (
                <Paper
                  key={bloqueo.id}
                  sx={{
                    p: 2.5,
                    opacity: bloqueo.activo ? 1 : 0.6,
                    borderLeft: "5px solid #8A675F",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: {
                        xs: "column",
                        md: "row",
                      },
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Box>
                      <Typography
                        variant="h5"
                        sx={{
                          textTransform: "capitalize",
                        }}
                      >
                        {bloqueo.tipo}
                      </Typography>

                      <Typography>
                        {formatearFechaHora(bloqueo.fecha_hora_desde)}
                        {" — "}
                        {formatearFechaHora(bloqueo.fecha_hora_hasta)}
                      </Typography>

                      <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        {bloqueo.profesional_id
                          ? nombreCompleto(bloqueo.profesionales)
                          : "Bloqueo general"}
                      </Typography>

                      {bloqueo.motivo && (
                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                          {bloqueo.motivo}
                        </Typography>
                      )}

                      {!bloqueo.activo && (
                        <Typography
                          sx={{
                            mt: 1,
                            fontSize: "0.8rem",
                            fontWeight: 700,
                          }}
                        >
                          Bloqueo inactivo
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1,
                        alignItems: "flex-start",
                      }}
                    >
                      <Button onClick={() => editarBloqueo(bloqueo)}>
                        Editar
                      </Button>

                      <Button onClick={() => alternarBloqueo(bloqueo)}>
                        {bloqueo.activo ? "Desactivar" : "Activar"}
                      </Button>

                      <Button onClick={() => eliminarBloqueo(bloqueo.id)}>
                        Eliminar
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </>
      )}

      <Dialog
        open={Boolean(bloqueoEditado)}
        onClose={() => setBloqueoEditado(null)}
        fullWidth
        maxWidth="sm"
      >
        {bloqueoEditado && (
          <>
            <DialogTitle>
              {bloqueoEditado.id ? "Editar bloqueo" : "Nuevo bloqueo"}
            </DialogTitle>

            <DialogContent>
              <TextField
                select
                label="Profesional"
                value={bloqueoEditado.profesional_id}
                onChange={(event) =>
                  setBloqueoEditado((actual) => ({
                    ...actual,
                    profesional_id: event.target.value,
                  }))
                }
                helperText="Dejalo en General para bloquear la agenda completa."
                sx={{ mt: 1, mb: 2 }}
              >
                <MenuItem value="">General</MenuItem>

                {profesionales.map((profesional) => (
                  <MenuItem key={profesional.id} value={profesional.id}>
                    {nombreCompleto(profesional)}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Tipo"
                value={bloqueoEditado.tipo}
                onChange={(event) =>
                  setBloqueoEditado((actual) => ({
                    ...actual,
                    tipo: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Desde"
                type="datetime-local"
                value={bloqueoEditado.fecha_hora_desde}
                onChange={(event) =>
                  setBloqueoEditado((actual) => ({
                    ...actual,
                    fecha_hora_desde: event.target.value,
                  }))
                }
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                label="Hasta"
                type="datetime-local"
                value={bloqueoEditado.fecha_hora_hasta}
                onChange={(event) =>
                  setBloqueoEditado((actual) => ({
                    ...actual,
                    fecha_hora_hasta: event.target.value,
                  }))
                }
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                label="Motivo"
                value={bloqueoEditado.motivo || ""}
                onChange={(event) =>
                  setBloqueoEditado((actual) => ({
                    ...actual,
                    motivo: event.target.value,
                  }))
                }
                multiline
                minRows={3}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={bloqueoEditado.activo}
                    onChange={(event) =>
                      setBloqueoEditado((actual) => ({
                        ...actual,
                        activo: event.target.checked,
                      }))
                    }
                  />
                }
                label="Bloqueo activo"
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setBloqueoEditado(null)}>Cancelar</Button>

              <Button
                variant="contained"
                onClick={guardarBloqueoActual}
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
