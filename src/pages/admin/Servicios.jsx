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
  cambiarEstadoCategoria,
  cambiarEstadoServicio,
  guardarCategoria,
  guardarServicio,
  obtenerCategoriasAdmin,
  obtenerServiciosAdmin,
} from "../../services/adminService";

const CATEGORIA_VACIA = {
  nombre: "",
  slug: "",
  descripcion: "",
  imagen_url: "",
  orden: 0,
  activa: true,
};

const SERVICIO_VACIO = {
  categoria_id: "",
  nombre: "",
  slug: "",
  descripcion_corta: "",
  descripcion: "",
  duracion_minutos: 30,
  precio_base: 0,
  porcentaje_sena: 20,
  tiempo_preparacion_minutos: 0,
  tiempo_posterior_minutos: 0,
  imagen_url: "",
  activo: true,
};

export default function Servicios() {
  const [tab, setTab] = useState(0);
  const [categorias, setCategorias] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [categoriaEditada, setCategoriaEditada] = useState(null);
  const [servicioEditado, setServicioEditado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const [datosCategorias, datosServicios] = await Promise.all([
        obtenerCategoriasAdmin(),
        obtenerServiciosAdmin(),
      ]);

      setCategorias(datosCategorias);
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

  async function guardarCategoriaActual() {
    try {
      setGuardando(true);
      await guardarCategoria(categoriaEditada);
      setCategoriaEditada(null);
      await cargar();
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  async function guardarServicioActual() {
    try {
      setGuardando(true);
      await guardarServicio(servicioEditado);
      setServicioEditado(null);
      await cargar();
    } catch (errorGuardado) {
      setError(errorGuardado.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Box>
      <Typography variant="h3">Servicios</Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        Administración de categorías y tratamientos.
      </Typography>

      <Tabs
        value={tab}
        onChange={(_event, nuevoValor) => setTab(nuevoValor)}
        sx={{ mb: 3 }}
      >
        <Tab label="Servicios" />
        <Tab label="Categorías" />
      </Tabs>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {cargando ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : tab === 0 ? (
        <>
          <Button
            variant="contained"
            onClick={() => setServicioEditado({ ...SERVICIO_VACIO })}
            sx={{ mb: 3 }}
          >
            Nuevo servicio
          </Button>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, 1fr)",
                xl: "repeat(3, 1fr)",
              },
              gap: 2,
            }}
          >
            {servicios.map((servicio) => (
              <Paper key={servicio.id} sx={{ p: 3 }}>
                <Typography variant="h5">{servicio.nombre}</Typography>

                <Typography color="text.secondary">
                  {servicio.categorias?.nombre}
                </Typography>

                <Typography sx={{ mt: 2 }}>
                  {servicio.duracion_minutos} minutos
                </Typography>

                <Typography fontWeight={700}>
                  ${Number(servicio.precio_base).toLocaleString("es-AR")}
                </Typography>

                <Typography>Seña: {servicio.porcentaje_sena}%</Typography>

                <Box sx={{ display: "flex", gap: 1, mt: 3 }}>
                  <Button onClick={() => setServicioEditado({ ...servicio })}>
                    Editar
                  </Button>

                  <Button
                    onClick={async () => {
                      await cambiarEstadoServicio(
                        servicio.id,
                        !servicio.activo,
                      );
                      await cargar();
                    }}
                  >
                    {servicio.activo ? "Desactivar" : "Activar"}
                  </Button>
                </Box>
              </Paper>
            ))}
          </Box>
        </>
      ) : (
        <>
          <Button
            variant="contained"
            onClick={() => setCategoriaEditada({ ...CATEGORIA_VACIA })}
            sx={{ mb: 3 }}
          >
            Nueva categoría
          </Button>

          <Box sx={{ display: "grid", gap: 1.5 }}>
            {categorias.map((categoria) => (
              <Paper key={categoria.id} sx={{ p: 2.5 }}>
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
                    <Typography fontWeight={700}>{categoria.nombre}</Typography>

                    <Typography color="text.secondary">
                      {categoria.descripcion || "Sin descripción"}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      onClick={() =>
                        setCategoriaEditada({
                          ...categoria,
                        })
                      }
                    >
                      Editar
                    </Button>

                    <Button
                      onClick={async () => {
                        await cambiarEstadoCategoria(
                          categoria.id,
                          !categoria.activa,
                        );
                        await cargar();
                      }}
                    >
                      {categoria.activa ? "Desactivar" : "Activar"}
                    </Button>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        </>
      )}

      <Dialog
        open={Boolean(servicioEditado)}
        onClose={() => setServicioEditado(null)}
        fullWidth
        maxWidth="md"
      >
        {servicioEditado && (
          <>
            <DialogTitle>
              {servicioEditado.id ? "Editar servicio" : "Nuevo servicio"}
            </DialogTitle>

            <DialogContent>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                  },
                  gap: 2,
                  pt: 1,
                }}
              >
                <TextField
                  select
                  label="Categoría"
                  value={servicioEditado.categoria_id}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      categoria_id: event.target.value,
                    }))
                  }
                >
                  {categorias.map((categoria) => (
                    <MenuItem key={categoria.id} value={categoria.id}>
                      {categoria.nombre}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Nombre"
                  value={servicioEditado.nombre}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      nombre: event.target.value,
                    }))
                  }
                />

                <TextField
                  label="Slug"
                  value={servicioEditado.slug}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      slug: event.target.value,
                    }))
                  }
                />

                <TextField
                  label="Duración en minutos"
                  type="number"
                  value={servicioEditado.duracion_minutos}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      duracion_minutos: event.target.value,
                    }))
                  }
                />

                <TextField
                  label="Precio base"
                  type="number"
                  value={servicioEditado.precio_base}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      precio_base: event.target.value,
                    }))
                  }
                />

                <TextField
                  label="Porcentaje de seña"
                  type="number"
                  value={servicioEditado.porcentaje_sena}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      porcentaje_sena: event.target.value,
                    }))
                  }
                />

                <TextField
                  label="Preparación previa (minutos)"
                  type="number"
                  value={servicioEditado.tiempo_preparacion_minutos}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      tiempo_preparacion_minutos: event.target.value,
                    }))
                  }
                />

                <TextField
                  label="Tiempo posterior (minutos)"
                  type="number"
                  value={servicioEditado.tiempo_posterior_minutos}
                  onChange={(event) =>
                    setServicioEditado((actual) => ({
                      ...actual,
                      tiempo_posterior_minutos: event.target.value,
                    }))
                  }
                />
              </Box>

              <TextField
                label="Descripción corta"
                value={servicioEditado.descripcion_corta || ""}
                onChange={(event) =>
                  setServicioEditado((actual) => ({
                    ...actual,
                    descripcion_corta: event.target.value,
                  }))
                }
                sx={{ mt: 2 }}
              />

              <TextField
                label="Descripción"
                value={servicioEditado.descripcion || ""}
                onChange={(event) =>
                  setServicioEditado((actual) => ({
                    ...actual,
                    descripcion: event.target.value,
                  }))
                }
                multiline
                minRows={3}
                sx={{ mt: 2 }}
              />

              <TextField
                label="URL de imagen"
                value={servicioEditado.imagen_url || ""}
                onChange={(event) =>
                  setServicioEditado((actual) => ({
                    ...actual,
                    imagen_url: event.target.value,
                  }))
                }
                sx={{ mt: 2 }}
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
                label="Servicio activo"
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setServicioEditado(null)}>Cancelar</Button>

              <Button
                variant="contained"
                onClick={guardarServicioActual}
                disabled={guardando}
              >
                Guardar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog
        open={Boolean(categoriaEditada)}
        onClose={() => setCategoriaEditada(null)}
        fullWidth
        maxWidth="sm"
      >
        {categoriaEditada && (
          <>
            <DialogTitle>
              {categoriaEditada.id ? "Editar categoría" : "Nueva categoría"}
            </DialogTitle>

            <DialogContent>
              <TextField
                label="Nombre"
                value={categoriaEditada.nombre}
                onChange={(event) =>
                  setCategoriaEditada((actual) => ({
                    ...actual,
                    nombre: event.target.value,
                  }))
                }
                sx={{ mt: 1, mb: 2 }}
              />

              <TextField
                label="Slug"
                value={categoriaEditada.slug}
                onChange={(event) =>
                  setCategoriaEditada((actual) => ({
                    ...actual,
                    slug: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Descripción"
                value={categoriaEditada.descripcion || ""}
                onChange={(event) =>
                  setCategoriaEditada((actual) => ({
                    ...actual,
                    descripcion: event.target.value,
                  }))
                }
                multiline
                minRows={3}
                sx={{ mb: 2 }}
              />

              <TextField
                label="URL de imagen"
                value={categoriaEditada.imagen_url || ""}
                onChange={(event) =>
                  setCategoriaEditada((actual) => ({
                    ...actual,
                    imagen_url: event.target.value,
                  }))
                }
                sx={{ mb: 2 }}
              />

              <TextField
                label="Orden"
                type="number"
                value={categoriaEditada.orden}
                onChange={(event) =>
                  setCategoriaEditada((actual) => ({
                    ...actual,
                    orden: event.target.value,
                  }))
                }
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={categoriaEditada.activa}
                    onChange={(event) =>
                      setCategoriaEditada((actual) => ({
                        ...actual,
                        activa: event.target.checked,
                      }))
                    }
                  />
                }
                label="Categoría activa"
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setCategoriaEditada(null)}>
                Cancelar
              </Button>

              <Button
                variant="contained"
                onClick={guardarCategoriaActual}
                disabled={guardando}
              >
                Guardar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
