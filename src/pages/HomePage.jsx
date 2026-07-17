import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Typography,
} from "@mui/material";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import VolunteerActivismRoundedIcon from "@mui/icons-material/VolunteerActivismRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import InstagramIcon from "@mui/icons-material/Instagram";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import ReservaDialog from "../components/reserva/ReservaDialog";
import { obtenerTodosLosServicios } from "../services/catalogoService";
import heroImage from "../assets/aura-glow-hero.png";
import salonImagen from "../assets/aura-glow-salon.png";

const COLORES = {
  terracotaClaro: "#C98272",
  terracotaMedio: "#B96F60",
  terracotaOscuro: "#6B3F35",
  marronSuave: "#8A675F",
  fondoServicios: "#F8EAE5",
  fondoSobreNosotros: "#FFF9F6",
  fondoUbicacion: "#F3DED6",
  fondoTarjeta: "#FFFDFC",
  borde: "#E7CFC7",
};

const descripcionesCategorias = {
  Masajes: "Relajación, bienestar y cuidado corporal.",
  Uñas: "Manicura, semipermanente, nail art y extensiones.",
  Cejas: "Diseño, perfilado y tratamientos para realzar tu mirada.",
  Pestañas: "Lifting, extensiones y definición de pestañas.",
};

function obtenerDescripcionCategoria(nombre) {
  return (
    descripcionesCategorias[nombre] ??
    "Tratamientos pensados para cuidarte y realzar tu belleza."
  );
}

function obtenerIconoCategoria(indice) {
  if (indice % 3 === 0) {
    return <SpaRoundedIcon fontSize="large" />;
  }

  if (indice % 3 === 1) {
    return <AutoAwesomeRoundedIcon fontSize="large" />;
  }

  return <VolunteerActivismRoundedIcon fontSize="large" />;
}

export default function HomePage() {
  const [reservaAbierta, setReservaAbierta] = useState(false);
  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [errorServicios, setErrorServicios] = useState("");

  useEffect(() => {
    let componenteActivo = true;

    async function cargarServicios() {
      try {
        setCargandoServicios(true);
        setErrorServicios("");

        const resultado = await obtenerTodosLosServicios();

        if (componenteActivo) {
          setServicios(resultado);
        }
      } catch (error) {
        if (componenteActivo) {
          setErrorServicios(error.message);
        }
      } finally {
        if (componenteActivo) {
          setCargandoServicios(false);
        }
      }
    }

    cargarServicios();

    return () => {
      componenteActivo = false;
    };
  }, []);

  const categoriasAgrupadas = servicios.reduce((acumulador, servicio) => {
    const categoria = servicio.categorias;

    if (!categoria) {
      return acumulador;
    }

    if (!acumulador[categoria.id]) {
      acumulador[categoria.id] = {
        id: categoria.id,
        nombre: categoria.nombre,
        servicios: [],
      };
    }

    acumulador[categoria.id].servicios.push(servicio);

    return acumulador;
  }, {});

  const categorias = Object.values(categoriasAgrupadas);

  return (
    <>
      <Box component="main">
        {/* PORTADA */}
        <Box
          component="section"
          sx={{
            minHeight: "100vh",
            position: "relative",
            display: "grid",
            placeItems: "center",
            backgroundImage: `
              linear-gradient(
                rgba(39, 21, 17, 0.44),
                rgba(39, 21, 17, 0.58)
              ),
              url("${heroImage}")
            `,
            backgroundSize: "cover",
            backgroundPosition: "center",
            color: "#FFFFFF",
          }}
        >
          <Container
            maxWidth="md"
            sx={{
              position: "relative",
              zIndex: 1,
              textAlign: "center",
              py: 12,
            }}
          >
            <Typography
              component="p"
              sx={{
                mb: 2,
                fontSize: {
                  xs: "0.75rem",
                  sm: "0.88rem",
                },
                fontWeight: 600,
                letterSpacing: "0.3em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.9)",
              }}
            >
              Belleza · Bienestar · Cuidado
            </Typography>

            <Typography
              component="h1"
              sx={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontStyle: "italic",
                fontWeight: 600,
                lineHeight: 0.95,
                fontSize: {
                  xs: "4rem",
                  sm: "6.4rem",
                  md: "8rem",
                },
                color: "#FFFFFF",
                textShadow: "0 6px 30px rgba(0,0,0,0.3)",
              }}
            >
              Aura Glow
            </Typography>

            <Typography
              sx={{
                maxWidth: 640,
                mx: "auto",
                mt: 3,
                mb: 4,
                fontSize: {
                  xs: "0.98rem",
                  sm: "1.15rem",
                },
                lineHeight: 1.8,
                color: "rgba(255,255,255,0.9)",
              }}
            >
              Un espacio dedicado a tu bienestar, donde cada detalle está
              pensado para que te sientas cuidada.
            </Typography>

            <Button
              size="large"
              onClick={() => setReservaAbierta(true)}
              sx={{
                px: {
                  xs: 3.8,
                  sm: 5.5,
                },
                py: 1.55,
                bgcolor: COLORES.terracotaClaro,
                color: "#FFFFFF",
                fontSize: {
                  xs: "0.9rem",
                  sm: "1rem",
                },
                fontWeight: 700,
                letterSpacing: "0.09em",
                boxShadow: "0 10px 25px rgba(66, 28, 20, 0.28)",

                "&:hover": {
                  bgcolor: COLORES.terracotaMedio,
                  boxShadow: "0 13px 30px rgba(66, 28, 20, 0.34)",
                },
              }}
            >
              RESERVAR TURNO
            </Button>
          </Container>

          <Box
            sx={{
              position: "absolute",
              bottom: 25,
              left: "50%",
              transform: "translateX(-50%)",
              color: "rgba(255,255,255,0.75)",
              fontSize: "0.72rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              textAlign: "center",
              width: "100%",
              px: 2,
            }}
          >
            Deslizá para conocer más
          </Box>
        </Box>

        {/* SERVICIOS */}
        <Box
          id="servicios"
          component="section"
          sx={{
            py: {
              xs: 8,
              md: 12,
            },
            bgcolor: COLORES.fondoServicios,
          }}
        >
          <Container maxWidth="lg">
            <Box sx={{ textAlign: "center", mb: 6 }}>
              <Typography
                component="p"
                sx={{
                  color: COLORES.terracotaMedio,
                  fontWeight: 700,
                  letterSpacing: "0.17em",
                  textTransform: "uppercase",
                  fontSize: "0.78rem",
                  mb: 1.5,
                }}
              >
                Cuidamos cada detalle
              </Typography>

              <Typography
                component="h2"
                sx={{
                  fontFamily: '"Cormorant Garamond", Georgia, serif',
                  color: COLORES.terracotaOscuro,
                  fontWeight: 600,
                  fontSize: {
                    xs: "2.8rem",
                    md: "4rem",
                  },
                  lineHeight: 1,
                }}
              >
                Nuestros servicios
              </Typography>

              <Typography
                sx={{
                  maxWidth: 650,
                  mx: "auto",
                  mt: 2,
                  lineHeight: 1.8,
                  color: COLORES.marronSuave,
                }}
              >
                Elegí el tratamiento ideal para vos y reservá con la profesional
                que prefieras.
              </Typography>
            </Box>

            {cargandoServicios ? (
              <Box sx={{ display: "grid", placeItems: "center", py: 5 }}>
                <CircularProgress sx={{ color: COLORES.terracotaClaro }} />
              </Box>
            ) : errorServicios ? (
              <Alert severity="error">{errorServicios}</Alert>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "stretch",
                  flexWrap: "wrap",
                  gap: 2.5,
                  maxWidth: 1020,
                  mx: "auto",
                }}
              >
                {categorias.map((categoria, indice) => (
                  <Box
                    key={categoria.id}
                    sx={{
                      width: {
                        xs: "100%",
                        sm: "calc(50% - 12px)",
                        md: 300,
                      },
                      maxWidth: 340,
                      minHeight: 235,
                      p: 3,
                      bgcolor: COLORES.fondoTarjeta,
                      borderRadius: 3,
                      border: `1px solid ${COLORES.borde}`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      textAlign: "center",
                      transition:
                        "transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease",
                      boxShadow: "0 7px 22px rgba(107, 63, 53, 0.07)",

                      "&:hover": {
                        transform: "translateY(-5px)",
                        boxShadow: "0 14px 30px rgba(107, 63, 53, 0.13)",
                        borderColor: COLORES.terracotaClaro,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 58,
                        height: 58,
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        bgcolor: "rgba(201, 130, 114, 0.14)",
                        color: COLORES.terracotaMedio,
                        mb: 2,
                      }}
                    >
                      {obtenerIconoCategoria(indice)}
                    </Box>

                    <Typography
                      sx={{
                        fontFamily: '"Cormorant Garamond", Georgia, serif',
                        color: COLORES.terracotaOscuro,
                        fontWeight: 600,
                        fontSize: "1.65rem",
                        lineHeight: 1.1,
                      }}
                    >
                      {categoria.nombre}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        mt: 1.3,
                        lineHeight: 1.65,
                        color: COLORES.marronSuave,
                      }}
                    >
                      {obtenerDescripcionCategoria(categoria.nombre)}
                    </Typography>

                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{
                        mt: "auto",
                        pt: 2,
                        color: COLORES.terracotaMedio,
                      }}
                    >
                      {categoria.servicios.length}{" "}
                      {categoria.servicios.length === 1
                        ? "servicio"
                        : "servicios"}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}

            <Box sx={{ textAlign: "center", mt: 5 }}>
              <Button
                onClick={() => setReservaAbierta(true)}
                sx={{
                  bgcolor: COLORES.terracotaClaro,
                  color: "#FFFFFF",
                  px: 3.5,

                  "&:hover": {
                    bgcolor: COLORES.terracotaMedio,
                  },
                }}
              >
                Ver disponibilidad y reservar
              </Button>
            </Box>
          </Container>
        </Box>

        {/* SOBRE AURA GLOW */}
        <Box
          component="section"
          sx={{
            py: {
              xs: 8,
              md: 12,
            },
            bgcolor: COLORES.fondoSobreNosotros,
          }}
        >
          <Container maxWidth="lg">
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "1.05fr 0.95fr",
                },
                gap: {
                  xs: 4,
                  md: 8,
                },
                alignItems: "center",
              }}
            >
              <Box
                component="img"
                src={salonImagen}
                alt="Productos y tratamientos de Aura Glow"
                sx={{
                  width: "100%",
                  height: {
                    xs: 330,
                    sm: 440,
                    md: 500,
                  },
                  objectFit: "cover",
                  objectPosition: "center",
                  borderRadius: 3,
                  boxShadow: "0 18px 45px rgba(107, 63, 53, 0.14)",
                }}
              />

              <Box>
                <Typography
                  component="p"
                  sx={{
                    color: COLORES.terracotaMedio,
                    fontWeight: 700,
                    letterSpacing: "0.17em",
                    textTransform: "uppercase",
                    fontSize: "0.78rem",
                    mb: 1.5,
                  }}
                >
                  Sobre nosotros
                </Typography>

                <Typography
                  component="h2"
                  sx={{
                    fontFamily: '"Cormorant Garamond", Georgia, serif',
                    color: COLORES.terracotaOscuro,
                    fontWeight: 600,
                    fontSize: {
                      xs: "2.8rem",
                      md: "3.8rem",
                    },
                    lineHeight: 1,
                  }}
                >
                  Sobre Aura Glow
                </Typography>

                <Typography
                  sx={{
                    mt: 2.5,
                    lineHeight: 1.9,
                    color: COLORES.marronSuave,
                  }}
                >
                  En Aura Glow creemos que cuidarte también es regalarte un
                  momento para vos. Creamos un ambiente cálido y relajante donde
                  combinamos atención personalizada, profesionalismo y
                  tratamientos pensados para realzar tu belleza natural.
                </Typography>

                <Typography
                  sx={{
                    mt: 2,
                    lineHeight: 1.9,
                    color: COLORES.marronSuave,
                  }}
                >
                  Ofrecemos servicios de masajes, uñas, cejas y pestañas,
                  realizados por profesionales especializadas.
                </Typography>

                <Button
                  onClick={() => setReservaAbierta(true)}
                  sx={{
                    mt: 3.5,
                    px: 3.2,
                    py: 1.25,
                    minHeight: "auto",
                    bgcolor: "transparent",
                    color: COLORES.terracotaOscuro,
                    border: `1px solid ${COLORES.terracotaClaro}`,
                    borderRadius: 0,
                    fontFamily: '"Montserrat", Arial, sans-serif',
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    boxShadow: "none",

                    "&:hover": {
                      bgcolor: COLORES.terracotaClaro,
                      color: "#FFFFFF",
                      borderColor: COLORES.terracotaClaro,
                      boxShadow: "none",
                      transform: "none",
                    },
                  }}
                >
                  Quiero reservar
                </Button>
              </Box>
            </Box>
          </Container>
        </Box>

        {/* UBICACIÓN */}
        <Box
          component="section"
          sx={{
            py: {
              xs: 8,
              md: 12,
            },
            bgcolor: COLORES.fondoUbicacion,
          }}
        >
          <Container maxWidth="lg">
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "0.8fr 1.2fr",
                },
                gap: 4,
                alignItems: "stretch",
              }}
            >
              <Box
                sx={{
                  p: {
                    xs: 3,
                    md: 5,
                  },
                  bgcolor: "rgba(255, 253, 252, 0.75)",
                  borderRadius: 3,
                  border: `1px solid ${COLORES.borde}`,
                  boxShadow: "0 10px 28px rgba(107, 63, 53, 0.08)",
                }}
              >
                <Typography
                  component="p"
                  sx={{
                    color: COLORES.terracotaMedio,
                    fontWeight: 700,
                    letterSpacing: "0.17em",
                    textTransform: "uppercase",
                    fontSize: "0.78rem",
                    mb: 1.5,
                  }}
                >
                  Encontranos
                </Typography>

                <Typography
                  component="h2"
                  sx={{
                    fontFamily: '"Cormorant Garamond", Georgia, serif',
                    color: COLORES.terracotaOscuro,
                    fontWeight: 600,
                    fontSize: {
                      xs: "2.6rem",
                      md: "3.3rem",
                    },
                    lineHeight: 1,
                  }}
                >
                  Nuestra ubicación
                </Typography>

                <Box sx={{ mt: 3.5, display: "grid", gap: 2.5 }}>
                  <DatoContacto
                    icono={<LocationOnRoundedIcon />}
                    titulo="Dirección"
                    texto="Córdoba, Argentina"
                  />

                  <DatoContacto
                    icono={<AccessTimeRoundedIcon />}
                    titulo="Horarios"
                    texto="Lunes a sábado · Con turno previo"
                  />

                  <DatoContacto
                    icono={<WhatsAppIcon />}
                    titulo="WhatsApp"
                    texto="+54 9 351 000 0000"
                  />
                </Box>

                <Typography
                  variant="body2"
                  sx={{
                    mt: 3,
                    lineHeight: 1.7,
                    color: COLORES.marronSuave,
                  }}
                >
                  Más adelante reemplazaremos estos datos por la dirección,
                  teléfono y horarios definitivos del centro.
                </Typography>
              </Box>

              <Box
                component="iframe"
                title="Ubicación de Aura Glow"
                src="https://www.google.com/maps?q=Córdoba%2C%20Argentina&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                sx={{
                  width: "100%",
                  minHeight: {
                    xs: 380,
                    md: 500,
                  },
                  border: 0,
                  borderRadius: 3,
                  boxShadow: "0 14px 35px rgba(107, 63, 53, 0.14)",
                }}
              />
            </Box>
          </Container>
        </Box>
      </Box>

      {/* FOOTER */}
      <Box
        component="footer"
        sx={{
          bgcolor: COLORES.terracotaOscuro,
          color: "#FFFFFF",
          py: 6,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexDirection: {
                xs: "column",
                md: "row",
              },
              justifyContent: "space-between",
              alignItems: {
                xs: "flex-start",
                md: "center",
              },
              gap: 3,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontFamily: '"Cormorant Garamond", Georgia, serif',
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: "2.4rem",
                  lineHeight: 1,
                  color: "#FFFFFF",
                }}
              >
                Aura Glow
              </Typography>

              <Typography
                sx={{
                  mt: 1,
                  color: "rgba(255,255,255,0.7)",
                }}
              >
                Belleza, bienestar y cuidado personal.
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 1 }}>
              <IconButton
                aria-label="Instagram"
                sx={{
                  color: "#FFFFFF",
                  bgcolor: "rgba(255,255,255,0.09)",

                  "&:hover": {
                    bgcolor: "rgba(255,255,255,0.17)",
                  },
                }}
              >
                <InstagramIcon />
              </IconButton>

              <IconButton
                aria-label="WhatsApp"
                sx={{
                  color: "#FFFFFF",
                  bgcolor: "rgba(255,255,255,0.09)",

                  "&:hover": {
                    bgcolor: "rgba(255,255,255,0.17)",
                  },
                }}
              >
                <WhatsAppIcon />
              </IconButton>
            </Box>
          </Box>

          <Divider
            sx={{
              my: 4,
              borderColor: "rgba(255,255,255,0.14)",
            }}
          />

          <Typography
            variant="body2"
            sx={{
              color: "rgba(255,255,255,0.6)",
              textAlign: {
                xs: "left",
                md: "center",
              },
            }}
          >
            © {new Date().getFullYear()} Aura Glow. Todos los derechos
            reservados.
          </Typography>
        </Container>
      </Box>

      <ReservaDialog
        open={reservaAbierta}
        onClose={() => setReservaAbierta(false)}
      />
    </>
  );
}

function DatoContacto({ icono, titulo, texto }) {
  return (
    <Box sx={{ display: "flex", gap: 1.8 }}>
      <Box
        sx={{
          width: 44,
          height: 44,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: "50%",
          bgcolor: "rgba(201, 130, 114, 0.17)",
          color: COLORES.terracotaMedio,
        }}
      >
        {icono}
      </Box>

      <Box>
        <Typography fontWeight={700} sx={{ color: COLORES.terracotaOscuro }}>
          {titulo}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            mt: 0.4,
            color: COLORES.marronSuave,
          }}
        >
          {texto}
        </Typography>
      </Box>
    </Box>
  );
}
