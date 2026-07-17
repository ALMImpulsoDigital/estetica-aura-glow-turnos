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
  TextField,
  Typography,
} from "@mui/material";

import {
  cambiarEstadoProfesional,
  cambiarEstadoServicioProfesional,
  eliminarHorarioProfesional,
  guardarHorarioProfesional,
  guardarProfesional,
  guardarServicioProfesional,
  obtenerHorariosProfesional,
  obtenerProfesionalesAdmin,
  obtenerServiciosAdmin,
  obtenerServiciosProfesional,
} from "../../services/adminService";

const PROFESIONAL_VACIA = {
  nombre: "",
  apellido: "",
  descripcion: "",
  foto_url: "",
  color_agenda: "#C98272",
  activo: true,
};

const SERVICIO_PROFESIONAL_VACIO = {
  id: null,
  profesional_id: "",
  servicio_id: "",
  precio_personalizado: "",
  duracion_personalizada_minutos: "",
  activo: true,
};

const HORARIO_VACIO = {
  id: null,
  profesional_id: "",
  dia_semana: 1,
  hora_desde: "09:00",
  hora_hasta: "18:00",
  activo: true,
};

const DIAS = [
  { valor: 0, nombre: "Domingo" },
  { valor: 1, nombre: "Lunes" },
  { valor: 2, nombre: "Martes" },
  { valor: 3, nombre: "Miércoles" },
  { valor: 4, nombre: "Jueves" },
  { valor: 5, nombre: "Viernes" },
  { valor: 6, nombre: "Sábado" },
];

function nombreCompleto(profesional) {
  return [profesional?.nombre, profesional?.apellido].filter(Boolean).join(" ");
}

function nombreDia(diaSemana) {
  return DIAS.find((dia) => dia.valor === Number(diaSemana))?.nombre ?? "Día";
}

function cortarHora(hora) {
  return String(hora || "").slice(0, 5);
}

export default function Profesionales() {
  const [profesionales, setProfesionales] = useState([]);
  const [servicios, setServicios] = useState([]);

  const [profesionalEditada, setProfesionalEditada] = useState(null);

  const [profesionalServicios, setProfesionalServicios] = useState(null);

  const [profesionalHorarios, setProfesionalHorarios] = useState(null);

  const [relacionesServicios, setRelacionesServicios] = useState([]);

  const [horarios, setHorarios] = useState([]);

  const [servicioEditado, setServicioEditado] = useState(null);

  const [horarioEditado, setHorarioEditado] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const [datosProfesionales, datosServicios] = await Promise.all([
        obtenerProfesionalesAdmin(),
        obtenerServiciosAdmin(),
      ]);

      setProfesionales(datosProfesionales);
      setServicios(datosServicios);
    } catch (errorCarga) {
      setError(errorCarga.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const temporizador = window.setTimeout(() => {
      void cargar();
    }, 0);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [cargar]);

  async function guardarDatosProfesional() {
    if (!profesionalEditada.nombre.trim()) {
      setError("El nombre de la profesional es obligatorio.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      await guardarProfesional(profesionalEditada);

      setProfesionalEditada(null);
      await cargar();
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  async function abrirServicios(profesional) {
    try {
      setCargandoDetalle(true);
      setError("");
      setProfesionalServicios(profesional);

      const datos = await obtenerServiciosProfesional(profesional.id);

      setRelacionesServicios(datos);
    } catch (errorCarga) {
      setError(errorCarga.message);
    } finally {
      setCargandoDetalle(false);
    }
  }

  function nuevoServicioProfesional() {
    setServicioEditado({
      ...SERVICIO_PROFESIONAL_VACIO,
      profesional_id: profesionalServicios.id,
    });
  }

  async function guardarRelacionServicio() {
    if (!servicioEditado.servicio_id) {
      setError("Seleccioná un servicio.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      await guardarServicioProfesional(servicioEditado);

      const datos = await obtenerServiciosProfesional(profesionalServicios.id);

      setRelacionesServicios(datos);
      setServicioEditado(null);
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  async function alternarServicio(relacion) {
    try {
      setError("");

      await cambiarEstadoServicioProfesional(relacion.id, !relacion.activo);

      const datos = await obtenerServiciosProfesional(profesionalServicios.id);

      setRelacionesServicios(datos);
    } catch (errorCambio) {
      setError(errorCambio.message);
    }
  }

  async function abrirHorarios(profesional) {
    try {
      setCargandoDetalle(true);
      setError("");
      setProfesionalHorarios(profesional);

      const datos = await obtenerHorariosProfesional(profesional.id);

      setHorarios(datos);
    } catch (errorCarga) {
      setError(errorCarga.message);
    } finally {
      setCargandoDetalle(false);
    }
  }

  function nuevoHorario() {
    setHorarioEditado({
      ...HORARIO_VACIO,
      profesional_id: profesionalHorarios.id,
    });
  }

  async function guardarHorarioActual() {
    if (!horarioEditado.hora_desde || !horarioEditado.hora_hasta) {
      setError("Completá la hora de inicio y finalización.");
      return;
    }

    if (horarioEditado.hora_desde >= horarioEditado.hora_hasta) {
      setError(
        "La hora de finalización debe ser posterior a la hora de inicio.",
      );
      return;
    }

    try {
      setGuardando(true);
      setError("");

      await guardarHorarioProfesional(horarioEditado);

      const datos = await obtenerHorariosProfesional(profesionalHorarios.id);

      setHorarios(datos);
      setHorarioEditado(null);
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarHorario(horarioId) {
    const confirmar = window.confirm("¿Querés eliminar esta franja horaria?");

    if (!confirmar) return;

    try {
      setError("");

      await eliminarHorarioProfesional(horarioId);

      const datos = await obtenerHorariosProfesional(profesionalHorarios.id);

      setHorarios(datos);
    } catch (errorEliminacion) {
      setError(errorEliminacion.message);
    }
  }

  return (
    <Box>
      <Typography variant="h3">Profesionales</Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Administración de profesionales, servicios y horarios de atención.
      </Typography>

      <Button
        variant="contained"
        onClick={() =>
          setProfesionalEditada({
            ...PROFESIONAL_VACIA,
          })
        }
        sx={{ mb: 3 }}
      >
        Nueva profesional
      </Button>

      {error && (
        <Alert severity="error" onClose={() => setError("")} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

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
      ) : !profesionales.length ? (
        <Paper sx={{ p: 4 }}>
          <Typography color="text.secondary">
            No hay profesionales cargadas.
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, minmax(0, 1fr))",
              xl: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {profesionales.map((profesional) => (
            <Paper
              key={profesional.id}
              sx={{
                p: 3,
                opacity: profesional.activo ? 1 : 0.65,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  bgcolor: profesional.color_agenda || "#C98272",
                  mb: 2,
                }}
              />

              <Typography variant="h5">
                {nombreCompleto(profesional)}
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 1,
                  mb: 2,
                  minHeight: 48,
                }}
              >
                {profesional.descripcion || "Sin descripción"}
              </Typography>

              <Typography
                sx={{
                  mb: 2,
                  fontSize: "0.82rem",
                  fontWeight: 700,
                }}
              >
                {profesional.activo ? "Activa" : "Inactiva"}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Button
                  onClick={() =>
                    setProfesionalEditada({
                      ...profesional,
                    })
                  }
                >
                  Editar
                </Button>

                <Button onClick={() => abrirServicios(profesional)}>
                  Servicios
                </Button>

                <Button onClick={() => abrirHorarios(profesional)}>
                  Horarios
                </Button>

                <Button
                  onClick={async () => {
                    try {
                      await cambiarEstadoProfesional(
                        profesional.id,
                        !profesional.activo,
                      );

                      await cargar();
                    } catch (errorCambio) {
                      setError(errorCambio.message);
                    }
                  }}
                >
                  {profesional.activo ? "Desactivar" : "Activar"}
                </Button>
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      {/* DATOS DE LA PROFESIONAL */}

      <Dialog
        open={Boolean(profesionalEditada)}
        onClose={() => setProfesionalEditada(null)}
        fullWidth
        maxWidth="sm"
      >
        {profesionalEditada && (
          <>
            <DialogTitle>
              {profesionalEditada.id
                ? "Editar profesional"
                : "Nueva profesional"}
            </DialogTitle>

            <DialogContent>
              <TextField
                label="Nombre"
                value={profesionalEditada.nombre}
                onChange={(event) =>
                  setProfesionalEditada((actual) => ({
                    ...actual,
                    nombre: event.target.value,
                  }))
                }
                sx={{ mt: 1, mb: 2 }}
              />

              <TextField
                label="Apellido"
                value={profesionalEditada.apellido || ""}
                onChange={(event) =>
                  setProfesionalEditada((actual) => ({
                    ...actual,
                    apellido: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Descripción"
                value={profesionalEditada.descripcion || ""}
                onChange={(event) =>
                  setProfesionalEditada((actual) => ({
                    ...actual,
                    descripcion: event.target.value,
                  }))
                }
                multiline
                minRows={3}
                sx={{ mb: 2 }}
              />

              <TextField
                label="URL de foto"
                value={profesionalEditada.foto_url || ""}
                onChange={(event) =>
                  setProfesionalEditada((actual) => ({
                    ...actual,
                    foto_url: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Color de agenda"
                type="color"
                value={profesionalEditada.color_agenda || "#C98272"}
                onChange={(event) =>
                  setProfesionalEditada((actual) => ({
                    ...actual,
                    color_agenda: event.target.value,
                  }))
                }
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={profesionalEditada.activo}
                    onChange={(event) =>
                      setProfesionalEditada((actual) => ({
                        ...actual,
                        activo: event.target.checked,
                      }))
                    }
                  />
                }
                label="Profesional activa"
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setProfesionalEditada(null)}>
                Cancelar
              </Button>

              <Button
                variant="contained"
                onClick={guardarDatosProfesional}
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar"}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* SERVICIOS DE LA PROFESIONAL */}

      <Dialog
        open={Boolean(profesionalServicios)}
        onClose={() => {
          setProfesionalServicios(null);
          setRelacionesServicios([]);
          setServicioEditado(null);
        }}
        fullWidth
        maxWidth="md"
      >
        {profesionalServicios && (
          <>
            <DialogTitle>
              Servicios de {nombreCompleto(profesionalServicios)}
            </DialogTitle>

            <DialogContent>
              <Button
                variant="contained"
                onClick={nuevoServicioProfesional}
                sx={{ mt: 1, mb: 3 }}
              >
                Asignar servicio
              </Button>

              {cargandoDetalle ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    py: 5,
                  }}
                >
                  <CircularProgress />
                </Box>
              ) : !relacionesServicios.length ? (
                <Typography color="text.secondary">
                  Esta profesional todavía no tiene servicios asignados.
                </Typography>
              ) : (
                <Box
                  sx={{
                    display: "grid",
                    gap: 1.5,
                  }}
                >
                  {relacionesServicios.map((relacion) => (
                    <Paper
                      key={relacion.id}
                      variant="outlined"
                      sx={{
                        p: 2,
                        opacity: relacion.activo ? 1 : 0.6,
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
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Typography fontWeight={700}>
                            {relacion.servicios?.nombre}
                          </Typography>

                          <Typography color="text.secondary">
                            Duración:{" "}
                            {relacion.duracion_personalizada_minutos ??
                              relacion.servicios?.duracion_minutos}{" "}
                            minutos
                          </Typography>

                          <Typography color="text.secondary">
                            Precio: $
                            {Number(
                              relacion.precio_personalizado ??
                                relacion.servicios?.precio_base ??
                                0,
                            ).toLocaleString("es-AR")}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            alignItems: "flex-start",
                          }}
                        >
                          <Button
                            onClick={() =>
                              setServicioEditado({
                                ...relacion,
                              })
                            }
                          >
                            Editar
                          </Button>

                          <Button onClick={() => alternarServicio(relacion)}>
                            {relacion.activo ? "Desactivar" : "Activar"}
                          </Button>
                        </Box>
                      </Box>
                    </Paper>
                  ))}
                </Box>
              )}
            </DialogContent>

            <DialogActions>
              <Button
                onClick={() => {
                  setProfesionalServicios(null);
                  setRelacionesServicios([]);
                  setServicioEditado(null);
                }}
              >
                Cerrar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* EDITAR SERVICIO ASIGNADO */}

      <Dialog
        open={Boolean(servicioEditado)}
        onClose={() => setServicioEditado(null)}
        fullWidth
        maxWidth="sm"
      >
        {servicioEditado && (
          <>
            <DialogTitle>
              {servicioEditado.id
                ? "Editar servicio asignado"
                : "Asignar servicio"}
            </DialogTitle>

            <DialogContent>
              <TextField
                select
                label="Servicio"
                value={servicioEditado.servicio_id}
                disabled={Boolean(servicioEditado.id)}
                onChange={(event) =>
                  setServicioEditado((actual) => ({
                    ...actual,
                    servicio_id: event.target.value,
                  }))
                }
                sx={{ mt: 1, mb: 2 }}
              >
                {servicios.map((servicio) => (
                  <MenuItem key={servicio.id} value={servicio.id}>
                    {servicio.nombre}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Precio personalizado"
                type="number"
                value={servicioEditado.precio_personalizado ?? ""}
                onChange={(event) =>
                  setServicioEditado((actual) => ({
                    ...actual,
                    precio_personalizado: event.target.value,
                  }))
                }
                helperText="Dejalo vacío para utilizar el precio base del servicio."
                sx={{ mb: 2 }}
              />

              <TextField
                label="Duración personalizada en minutos"
                type="number"
                value={servicioEditado.duracion_personalizada_minutos ?? ""}
                onChange={(event) =>
                  setServicioEditado((actual) => ({
                    ...actual,
                    duracion_personalizada_minutos: event.target.value,
                  }))
                }
                helperText="Dejalo vacío para utilizar la duración original."
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={servicioEditado.activo}
                    onChange={(event) =>
                      setServicioEditado((actual) => ({
                        ...actual,
                        activo: event.target.checked,
                      }))
                    }
                  />
                }
                label="Servicio activo para esta profesional"
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setServicioEditado(null)}>Cancelar</Button>

              <Button
                variant="contained"
                onClick={guardarRelacionServicio}
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar"}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* HORARIOS DE LA PROFESIONAL */}

      <Dialog
        open={Boolean(profesionalHorarios)}
        onClose={() => {
          setProfesionalHorarios(null);
          setHorarios([]);
          setHorarioEditado(null);
        }}
        fullWidth
        maxWidth="md"
      >
        {profesionalHorarios && (
          <>
            <DialogTitle>
              Horarios de {nombreCompleto(profesionalHorarios)}
            </DialogTitle>

            <DialogContent>
              <Button
                variant="contained"
                onClick={nuevoHorario}
                sx={{ mt: 1, mb: 3 }}
              >
                Agregar horario
              </Button>

              {cargandoDetalle ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    py: 5,
                  }}
                >
                  <CircularProgress />
                </Box>
              ) : !horarios.length ? (
                <Typography color="text.secondary">
                  Esta profesional todavía no tiene horarios cargados.
                </Typography>
              ) : (
                <Box
                  sx={{
                    display: "grid",
                    gap: 1.5,
                  }}
                >
                  {horarios.map((horario) => (
                    <Paper
                      key={horario.id}
                      variant="outlined"
                      sx={{
                        p: 2,
                        opacity: horario.activo ? 1 : 0.6,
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
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Typography fontWeight={700}>
                            {nombreDia(horario.dia_semana)}
                          </Typography>

                          <Typography color="text.secondary">
                            {cortarHora(horario.hora_desde)} a{" "}
                            {cortarHora(horario.hora_hasta)}
                          </Typography>

                          {!horario.activo && (
                            <Typography
                              sx={{
                                mt: 0.5,
                                fontSize: "0.8rem",
                              }}
                            >
                              Horario inactivo
                            </Typography>
                          )}
                        </Box>

                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            alignItems: "flex-start",
                          }}
                        >
                          <Button
                            onClick={() =>
                              setHorarioEditado({
                                ...horario,
                                hora_desde: cortarHora(horario.hora_desde),
                                hora_hasta: cortarHora(horario.hora_hasta),
                              })
                            }
                          >
                            Editar
                          </Button>

                          <Button onClick={() => eliminarHorario(horario.id)}>
                            Eliminar
                          </Button>
                        </Box>
                      </Box>
                    </Paper>
                  ))}
                </Box>
              )}
            </DialogContent>

            <DialogActions>
              <Button
                onClick={() => {
                  setProfesionalHorarios(null);
                  setHorarios([]);
                  setHorarioEditado(null);
                }}
              >
                Cerrar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* EDITAR HORARIO */}

      <Dialog
        open={Boolean(horarioEditado)}
        onClose={() => setHorarioEditado(null)}
        fullWidth
        maxWidth="sm"
      >
        {horarioEditado && (
          <>
            <DialogTitle>
              {horarioEditado.id ? "Editar horario" : "Agregar horario"}
            </DialogTitle>

            <DialogContent>
              <TextField
                select
                label="Día"
                value={horarioEditado.dia_semana}
                onChange={(event) =>
                  setHorarioEditado((actual) => ({
                    ...actual,
                    dia_semana: Number(event.target.value),
                  }))
                }
                sx={{ mt: 1, mb: 2 }}
              >
                {DIAS.map((dia) => (
                  <MenuItem key={dia.valor} value={dia.valor}>
                    {dia.nombre}
                  </MenuItem>
                ))}
              </TextField>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "1fr 1fr",
                  },
                  gap: 2,
                }}
              >
                <TextField
                  label="Desde"
                  type="time"
                  value={horarioEditado.hora_desde}
                  onChange={(event) =>
                    setHorarioEditado((actual) => ({
                      ...actual,
                      hora_desde: event.target.value,
                    }))
                  }
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />

                <TextField
                  label="Hasta"
                  type="time"
                  value={horarioEditado.hora_hasta}
                  onChange={(event) =>
                    setHorarioEditado((actual) => ({
                      ...actual,
                      hora_hasta: event.target.value,
                    }))
                  }
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Box>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={horarioEditado.activo}
                    onChange={(event) =>
                      setHorarioEditado((actual) => ({
                        ...actual,
                        activo: event.target.checked,
                      }))
                    }
                  />
                }
                label="Horario activo"
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setHorarioEditado(null)}>Cancelar</Button>

              <Button
                variant="contained"
                onClick={guardarHorarioActual}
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
