import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#C98272",
      dark: "#A96052",
      light: "#DDA79B",
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#8A574B",
      dark: "#6B3F35",
      light: "#B78579",
      contrastText: "#FFFFFF",
    },

    background: {
      default: "#FFF9F6",
      paper: "#FFFDFC",
    },

    text: {
      primary: "#6B3F35",
      secondary: "#8A675F",
    },

    divider: "#E7CFC7",

    success: {
      main: "#6F8B73",
    },

    error: {
      main: "#B75B55",
    },
  },

  typography: {
    fontFamily: '"Montserrat", Arial, sans-serif',

    h1: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: 600,
      fontStyle: "italic",
      lineHeight: 1,
    },

    h2: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: 600,
      lineHeight: 1.1,
      color: "#6B3F35",
    },

    h3: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: 600,
      color: "#6B3F35",
    },

    h4: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: 600,
      color: "#6B3F35",
    },

    h5: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: 600,
      color: "#6B3F35",
    },

    button: {
      fontFamily: '"Montserrat", Arial, sans-serif',
      fontWeight: 700,
      textTransform: "none",
      letterSpacing: "0.04em",
    },
  },

  shape: {
    borderRadius: 12,
  },

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },

      styleOverrides: {
        root: {
          minHeight: 46,
          borderRadius: 8,
          padding: "11px 25px",
          transition:
            "transform 180ms ease, background-color 180ms ease, box-shadow 180ms ease",

          "&:hover": {
            transform: "translateY(-2px)",
          },
        },

        containedPrimary: {
          backgroundColor: "#C98272",
          color: "#FFFFFF",
          boxShadow: "0 8px 20px rgba(157, 87, 72, 0.22)",

          "&:hover": {
            backgroundColor: "#B96F60",
            boxShadow: "0 11px 25px rgba(157, 87, 72, 0.28)",
          },
        },

        outlinedPrimary: {
          borderColor: "#C98272",
          color: "#A95E50",

          "&:hover": {
            borderColor: "#A95E50",
            backgroundColor: "rgba(201, 130, 114, 0.08)",
          },
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
        },
      },
    },

    MuiTextField: {
      defaultProps: {
        fullWidth: true,
        variant: "outlined",
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "#FFFDFC",
        },
      },
    },

    MuiStepIcon: {
      styleOverrides: {
        root: {
          "&.Mui-active": {
            color: "#C98272",
          },

          "&.Mui-completed": {
            color: "#8A574B",
          },
        },
      },
    },
  },
});