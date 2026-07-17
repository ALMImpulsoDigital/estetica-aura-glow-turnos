import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import {
  actualizarCliente,
  obtenerClientesAdmin,
} from "../../services/adminService";

function formatearDinero(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await obtenerClientesAdmin();

      setClientes(datos);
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

  const clientesFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) return clientes;

    return clientes.filter((cliente) =>
      [cliente.nombre, cliente.apellido, cliente.telefono, cliente.email]
        .filter(Boolean)
        .some((valor) => String(valor).toLowerCase().includes(texto)),
    );
  }, [clientes, busqueda]);

  async function guardar() {
    try {
      setGuardando(true);
      await actualizarCliente(seleccionado);
      setSeleccionado(null);
      await cargar();
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Box>
      <Typography variant="h3">Clientes</Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Datos e historial de reservas de los clientes.
      </Typography>

      <TextField
        label="Buscar por nombre, teléfono o email"
        value={busqueda}
        onChange={(event) => setBusqueda(event.target.value)}
        sx={{ mb: 3, maxWidth: 520 }}
      />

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
          {clientesFiltrados.map((cliente) => {
            const reservas = cliente.reservas ?? [];
            const totalGastado = reservas
              .filter((reserva) =>
                ["confirmada", "realizada"].includes(reserva.estado),
              )
              .reduce(
                (total, reserva) => total + Number(reserva.precio_total || 0),
                0,
              );

            return (
              <Paper
                key={cliente.id}
                onClick={() => setSeleccionado({ ...cliente })}
                sx={{
                  p: 2.5,
                  cursor: "pointer",
                }}
              >
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "1.4fr 1fr 160px 180px",
                    },
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography fontWeight={700}>
                      {cliente.nombre} {cliente.apellido}
                    </Typography>

                    <Typography color="text.secondary">
                      {cliente.email || "Sin email"}
                    </Typography>
                  </Box>

                  <Typography>{cliente.telefono}</Typography>

                  <Typography>{reservas.length} reservas</Typography>

                  <Typography fontWeight={700}>
                    {formatearDinero(totalGastado)}
                  </Typography>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}

      <Dialog
        open={Boolean(seleccionado)}
        onClose={() => setSeleccionado(null)}
        fullWidth
        maxWidth="sm"
      >
        {seleccionado && (
          <>
            <DialogTitle>Editar cliente</DialogTitle>

            <DialogContent>
              <TextField
                label="Nombre"
                value={seleccionado.nombre}
                onChange={(event) =>
                  setSeleccionado((actual) => ({
                    ...actual,
                    nombre: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Apellido"
                value={seleccionado.apellido}
                onChange={(event) =>
                  setSeleccionado((actual) => ({
                    ...actual,
                    apellido: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Teléfono"
                value={seleccionado.telefono}
                onChange={(event) =>
                  setSeleccionado((actual) => ({
                    ...actual,
                    telefono: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Email"
                value={seleccionado.email || ""}
                onChange={(event) =>
                  setSeleccionado((actual) => ({
                    ...actual,
                    email: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Notas internas"
                value={seleccionado.notas_internas || ""}
                onChange={(event) =>
                  setSeleccionado((actual) => ({
                    ...actual,
                    notas_internas: event.target.value,
                  }))
                }
                multiline
                minRows={3}
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setSeleccionado(null)}>Cancelar</Button>

              <Button
                variant="contained"
                onClick={guardar}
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
