import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

export default function LoginAdmin() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  async function ingresar(e) {
    e.preventDefault();

    setError("");

    try {
      await login(email, password);

      navigate("/admin");
    } catch {
      setError("Email o contraseña incorrectos.");
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#FFF9F6",
      }}
    >
      <Paper
        sx={{
          width: 420,
          p: 5,
          borderRadius: 4,
        }}
      >
        <Typography variant="h3" textAlign="center" mb={4}>
          Aura Glow
        </Typography>

        <Typography textAlign="center" color="text.secondary" mb={4}>
          Panel administrativo
        </Typography>

        <Box component="form" onSubmit={ingresar}>
          <TextField
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 2 }}
          />

          <TextField
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3 }}
          />

          {error && (
            <Alert sx={{ mb: 2 }} severity="error">
              {error}
            </Alert>
          )}

          <Button fullWidth type="submit" variant="contained">
            Ingresar
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
