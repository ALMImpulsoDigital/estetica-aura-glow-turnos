import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  LinearProgress,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import {
  obtenerCategorias,
  obtenerProfesionalesPorServicio,
  obtenerServiciosPorCategoria,
} from "../../services/catalogoService";
import { obtenerHorariosDisponibles } from "../../services/disponibilidadService";
import { crearReservaEIniciarPago } from "../../services/reservasService";

const pasos = [
  "Categoría",
  "Servicio",
  "Profesional",
  "Fecha",
  "Horario",
  "Tus datos",
  "Resumen",
];

const clienteInicial = {
  nombre: "",
  apellido: "",
  telefono: "",
  email: "",
};

function formatearPrecio(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Number(valor ?? 0));
}

function formatearFecha(fecha) {
  if (!fecha) {
    return "";
  }

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${fecha}T12:00:00Z`));
}

function fechaMinima() {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

function TarjetaSeleccion({ titulo, subtitulo, seleccionada, onClick }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        width: "100%",
        minHeight: 105,
        p: 2.2,
        borderRadius: 3,
        border: "1px solid",
        borderColor: seleccionada ? "primary.main" : "divider",
        bgcolor: seleccionada ? "rgba(200, 121, 107, 0.09)" : "#FFFFFF",
        textAlign: "left",
        cursor: "pointer",
        transition: "0.2s ease",
        color: "text.primary",
        boxShadow: seleccionada
          ? "0 8px 24px rgba(200, 121, 107, 0.14)"
          : "none",

        "&:hover": {
          borderColor: "primary.main",
          transform: "translateY(-2px)",
          boxShadow: "0 10px 24px rgba(69, 45, 39, 0.09)",
        },
      }}
    >
      <Typography fontWeight={700}>{titulo}</Typography>

      {subtitulo && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.7, lineHeight: 1.5 }}
        >
          {subtitulo}
        </Typography>
      )}
    </Box>
  );
}

export default function ReservaDialog({ open, onClose }) {
  const [pasoActivo, setPasoActivo] = useState(0);

  const [categorias, setCategorias] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [horarios, setHorarios] = useState([]);

  const [categoria, setCategoria] = useState(null);
  const [servicio, setServicio] = useState(null);
  const [profesional, setProfesional] = useState(null);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");

  const [cliente, setCliente] = useState(clienteInicial);
  const [observaciones, setObservaciones] = useState("");

  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [reservaCreada, setReservaCreada] = useState(null);

  const precioFinal = useMemo(() => {
    return profesional?.precioPersonalizado ?? servicio?.precio_base ?? 0;
  }, [profesional, servicio]);

  const duracionFinal = useMemo(() => {
    return (
      profesional?.duracionPersonalizadaMinutos ??
      servicio?.duracion_minutos ??
      0
    );
  }, [profesional, servicio]);

  const montoSena = useMemo(() => {
    const porcentaje = Number(servicio?.porcentaje_sena ?? 0);
    return Number(precioFinal) * (porcentaje / 100);
  }, [precioFinal, servicio]);

  useEffect(() => {
    if (!open) {
      return;
    }

    async function cargarCategorias() {
      try {
        setCargando(true);
        setError("");

        const resultado = await obtenerCategorias();
        setCategorias(resultado);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }

    cargarCategorias();
  }, [open]);

  useEffect(() => {
    if (!categoria?.id) {
      return;
    }

    let activo = true;

    async function cargarServicios() {
      try {
        setCargando(true);
        setError("");

        const resultado = await obtenerServiciosPorCategoria(categoria.id);

        if (activo) {
          setServicios(resultado);
        }
      } catch (err) {
        if (activo) {
          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarServicios();

    return () => {
      activo = false;
    };
  }, [categoria]);

  useEffect(() => {
    if (!servicio?.id) {
      return;
    }

    let activo = true;

    async function cargarProfesionales() {
      try {
        setCargando(true);
        setError("");

        const resultado = await obtenerProfesionalesPorServicio(servicio.id);

        if (activo) {
          setProfesionales(resultado);
        }
      } catch (err) {
        if (activo) {
          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarProfesionales();

    return () => {
      activo = false;
    };
  }, [servicio]);

  useEffect(() => {
    if (!servicio?.id || !profesional?.id || !fecha) {
      return;
    }

    let activo = true;

    async function cargarHorarios() {
      try {
        setCargando(true);
        setError("");

        const resultado = await obtenerHorariosDisponibles({
          servicioId: servicio.id,
          profesionalId: profesional.id,
          fecha,
        });

        if (activo) {
          setHorarios(resultado);
        }
      } catch (err) {
        if (activo) {
          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarHorarios();

    return () => {
      activo = false;
    };
  }, [servicio, profesional, fecha]);

  const limpiarReserva = () => {
    setPasoActivo(0);
    setCategoria(null);
    setServicio(null);
    setProfesional(null);
    setFecha("");
    setHora("");
    setCliente(clienteInicial);
    setObservaciones("");
    setServicios([]);
    setProfesionales([]);
    setHorarios([]);
    setError("");
    setReservaCreada(null);
  };

  const cerrarDialog = () => {
    onClose();

    window.setTimeout(() => {
      limpiarReserva();
    }, 250);
  };

  const seleccionarCategoria = (item) => {
    setCategoria(item);

    setServicio(null);
    setProfesional(null);
    setFecha("");
    setHora("");

    setServicios([]);
    setProfesionales([]);
    setHorarios([]);
  };

  const seleccionarServicio = (item) => {
    setServicio(item);

    setProfesional(null);
    setFecha("");
    setHora("");

    setProfesionales([]);
    setHorarios([]);
  };

  const seleccionarProfesional = (item) => {
    setProfesional(item);

    setFecha("");
    setHora("");
    setHorarios([]);
  };

  const actualizarCliente = (campo, valor) => {
    setCliente((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  };

  const validarPaso = () => {
    setError("");

    if (pasoActivo === 0 && !categoria) {
      setError("Seleccioná una categoría.");
      return false;
    }

    if (pasoActivo === 1 && !servicio) {
      setError("Seleccioná un servicio.");
      return false;
    }

    if (pasoActivo === 2 && !profesional) {
      setError("Seleccioná una profesional.");
      return false;
    }

    if (pasoActivo === 3 && !fecha) {
      setError("Seleccioná una fecha.");
      return false;
    }

    if (pasoActivo === 4 && !hora) {
      setError("Seleccioná un horario.");
      return false;
    }

    if (pasoActivo === 5) {
      if (cliente.nombre.trim().length < 2) {
        setError("Ingresá tu nombre.");
        return false;
      }

      if (cliente.apellido.trim().length < 2) {
        setError("Ingresá tu apellido.");
        return false;
      }

      if (cliente.telefono.trim().length < 6) {
        setError("Ingresá un teléfono válido.");
        return false;
      }

      if (
        cliente.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.email.trim())
      ) {
        setError("Ingresá un correo electrónico válido.");
        return false;
      }
    }

    return true;
  };

  const continuar = () => {
    if (!validarPaso()) {
      return;
    }

    setPasoActivo((actual) => Math.min(actual + 1, pasos.length - 1));
  };

  const volver = () => {
    setError("");
    setPasoActivo((actual) => Math.max(actual - 1, 0));
  };

  const confirmarReserva = async () => {
    try {
      setGuardando(true);
      setError("");

      const { urlPago } = await crearReservaEIniciarPago({
        servicioId: servicio.id,
        profesionalId: profesional.id,
        fecha,
        horaInicio: hora,
        cliente,
        observaciones,
      });

      window.location.href = urlPago;
    } catch (err) {
      console.error(err);

      setError(err.message || "No se pudo iniciar el proceso de pago.");
    } finally {
      setGuardando(false);
    }
  };

  const contenidoPaso = () => {
    if (cargando) {
      return (
        <Box
          sx={{
            minHeight: 260,
            display: "grid",
            placeItems: "center",
          }}
        >
          <CircularProgress />
        </Box>
      );
    }

    switch (pasoActivo) {
      case 0:
        return (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 1.5,
            }}
          >
            {categorias.map((item) => (
              <TarjetaSeleccion
                key={item.id}
                titulo={item.nombre}
                subtitulo="Ver servicios disponibles"
                seleccionada={categoria?.id === item.id}
                onClick={() => seleccionarCategoria(item)}
              />
            ))}
          </Box>
        );

      case 1:
        return (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 1.5,
            }}
          >
            {servicios.length === 0 ? (
              <Alert severity="info">
                No hay servicios activos en esta categoría.
              </Alert>
            ) : (
              servicios.map((item) => (
                <TarjetaSeleccion
                  key={item.id}
                  titulo={item.nombre}
                  subtitulo={`${item.duracion_minutos} minutos · ${formatearPrecio(
                    item.precio_base,
                  )}`}
                  seleccionada={servicio?.id === item.id}
                  onClick={() => seleccionarServicio(item)}
                />
              ))
            )}
          </Box>
        );

      case 2:
        return (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 1.5,
            }}
          >
            {profesionales.length === 0 ? (
              <Alert severity="info">
                No hay profesionales disponibles para este servicio.
              </Alert>
            ) : (
              profesionales.map((item) => (
                <TarjetaSeleccion
                  key={item.id}
                  titulo={`${item.nombre} ${item.apellido ?? ""}`.trim()}
                  subtitulo="Profesional disponible"
                  seleccionada={profesional?.id === item.id}
                  onClick={() => seleccionarProfesional(item)}
                />
              ))
            )}
          </Box>
        );

      case 3:
        return (
          <Box sx={{ maxWidth: 420, mx: "auto", py: 2 }}>
            <TextField
              label="Fecha del turno"
              type="date"
              value={fecha}
              onChange={(event) => {
                setFecha(event.target.value);
                setHora("");
                setHorarios([]);
              }}
              inputProps={{
                min: fechaMinima(),
              }}
              InputLabelProps={{
                shrink: true,
              }}
            />

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 2, lineHeight: 1.6 }}
            >
              Al seleccionar una fecha consultaremos los horarios reales de{" "}
              {profesional?.nombre}.
            </Typography>
          </Box>
        );

      case 4:
        return (
          <Box>
            {horarios.length === 0 ? (
              <Alert severity="info">
                No hay horarios disponibles para esta fecha. Probá con otro día.
              </Alert>
            ) : (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, 1fr)",
                    sm: "repeat(4, 1fr)",
                  },
                  gap: 1.3,
                }}
              >
                {horarios.map((horario) => (
                  <Button
                    key={horario}
                    variant={hora === horario ? "contained" : "outlined"}
                    onClick={() => setHora(horario)}
                    sx={{
                      borderRadius: 3,
                      py: 1.4,
                    }}
                  >
                    {horario}
                  </Button>
                ))}
              </Box>
            )}
          </Box>
        );

      case 5:
        return (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 2,
            }}
          >
            <TextField
              label="Nombre"
              value={cliente.nombre}
              onChange={(event) =>
                actualizarCliente("nombre", event.target.value)
              }
            />

            <TextField
              label="Apellido"
              value={cliente.apellido}
              onChange={(event) =>
                actualizarCliente("apellido", event.target.value)
              }
            />

            <TextField
              label="Teléfono"
              value={cliente.telefono}
              onChange={(event) =>
                actualizarCliente("telefono", event.target.value)
              }
            />

            <TextField
              label="Correo electrónico (opcional)"
              type="email"
              value={cliente.email}
              onChange={(event) =>
                actualizarCliente("email", event.target.value)
              }
            />

            <TextField
              label="Notas u observaciones (opcional)"
              multiline
              minRows={3}
              value={observaciones}
              onChange={(event) => setObservaciones(event.target.value)}
              sx={{
                gridColumn: {
                  xs: "auto",
                  sm: "1 / -1",
                },
              }}
            />
          </Box>
        );

      case 6:
        return (
          <Box
            sx={{
              bgcolor: "#FFFDFC",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 4,
              p: { xs: 2.3, sm: 3 },
            }}
          >
            <Typography variant="h5" sx={{ mb: 2.5 }}>
              Revisá tu reserva
            </Typography>

            <Box sx={{ display: "grid", gap: 1.3 }}>
              <DatoResumen etiqueta="Categoría" valor={categoria?.nombre} />

              <DatoResumen etiqueta="Servicio" valor={servicio?.nombre} />

              <DatoResumen
                etiqueta="Profesional"
                valor={`${profesional?.nombre ?? ""} ${
                  profesional?.apellido ?? ""
                }`.trim()}
              />

              <DatoResumen etiqueta="Fecha" valor={formatearFecha(fecha)} />

              <DatoResumen etiqueta="Horario" valor={`${hora} h`} />

              <DatoResumen
                etiqueta="Duración"
                valor={`${duracionFinal} minutos`}
              />

              <Divider sx={{ my: 1 }} />

              <DatoResumen
                etiqueta="Precio total"
                valor={formatearPrecio(precioFinal)}
              />

              <DatoResumen
                etiqueta={`Seña (${servicio?.porcentaje_sena ?? 0}%)`}
                valor={formatearPrecio(montoSena)}
                destacado
              />
            </Box>

            <Alert severity="info" sx={{ mt: 2.5 }}>
              Al continuar, el horario quedará reservado durante diez minutos
              para completar el pago de la seña.
            </Alert>
          </Box>
        );

      default:
        return null;
    }
  };

  if (reservaCreada) {
    return (
      <Dialog open={open} onClose={cerrarDialog} fullWidth maxWidth="sm">
        <DialogContent sx={{ p: { xs: 3, sm: 5 }, textAlign: "center" }}>
          <CheckCircleRoundedIcon
            sx={{
              fontSize: 74,
              color: "success.main",
              mb: 2,
            }}
          />

          <Typography variant="h4" sx={{ mb: 1.5 }}>
            Tu turno está reservado
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            El horario quedó bloqueado temporalmente mientras completás el pago
            de la seña.
          </Typography>

          <Box
            sx={{
              bgcolor: "background.default",
              borderRadius: 4,
              p: 2.5,
              mb: 3,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Código de reserva
            </Typography>

            <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
              {reservaCreada.codigo}
            </Typography>
          </Box>

          <Alert severity="warning" sx={{ mb: 3, textAlign: "left" }}>
            Disponés de diez minutos para completar el pago. La integración con
            Mercado Pago será el próximo paso.
          </Alert>

          <Button fullWidth variant="contained" size="large" disabled>
            Pagar seña con Mercado Pago
          </Button>

          <Button
            fullWidth
            variant="text"
            sx={{ mt: 1 }}
            onClick={cerrarDialog}
          >
            Cerrar
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={cerrarDialog}
      fullWidth
      maxWidth="md"
      scroll="paper"
    >
      {guardando && <LinearProgress />}

      <DialogContent sx={{ p: { xs: 2.2, sm: 4 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
            mb: 2.5,
          }}
        >
          <Box>
            <Typography variant="h4">Reservar turno</Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8 }}>
              Paso {pasoActivo + 1} de {pasos.length}
            </Typography>
          </Box>

          <IconButton aria-label="Cerrar reserva" onClick={cerrarDialog}>
            <CloseRoundedIcon />
          </IconButton>
        </Box>

        <Stepper
          activeStep={pasoActivo}
          alternativeLabel
          sx={{
            mb: 4,
            display: {
              xs: "none",
              md: "flex",
            },
          }}
        >
          {pasos.map((paso) => (
            <Step key={paso}>
              <StepLabel>{paso}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box sx={{ minHeight: 270 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {contenidoPaso()}
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box
          sx={{
            display: "flex",
            justifyContent: pasoActivo === 0 ? "flex-end" : "space-between",
            gap: 1.5,
          }}
        >
          {pasoActivo > 0 && (
            <Button
              variant="text"
              startIcon={<ArrowBackRoundedIcon />}
              onClick={volver}
              disabled={guardando}
            >
              Volver
            </Button>
          )}

          {pasoActivo < pasos.length - 1 ? (
            <Button variant="contained" onClick={continuar} disabled={cargando}>
              Continuar
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={confirmarReserva}
              disabled={guardando}
            >
              {guardando
                ? "Creando reserva..."
                : "Reservar y continuar al pago"}
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}

function DatoResumen({ etiqueta, valor, destacado = false }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 2,
      }}
    >
      <Typography color="text.secondary">{etiqueta}</Typography>

      <Typography
        fontWeight={destacado ? 700 : 600}
        color={destacado ? "primary.main" : "text.primary"}
        textAlign="right"
      >
        {valor}
      </Typography>
    </Box>
  );
}
