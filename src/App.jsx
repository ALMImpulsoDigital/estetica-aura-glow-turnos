import { Routes, Route } from "react-router-dom";

import HomePage from "./pages/HomePage";

import LoginAdmin from "./pages/admin/LoginAdmin";
import Dashboard from "./pages/admin/Dashboard";
import Agenda from "./pages/admin/Agenda";
import Reservas from "./pages/admin/Reservas";
import Clientes from "./pages/admin/Clientes";
import Servicios from "./pages/admin/Servicios";
import Profesionales from "./pages/admin/Profesionales";
import Pagos from "./pages/admin/Pagos";

import PrivateRoute from "./components/admin/PrivateRoute";
import AdminLayout from "./layouts/AdminLayout";

export default function App() {
  return (
    <Routes>
      {/* Sitio público */}
      <Route path="/" element={<HomePage />} />

      {/* Login administrador */}
      <Route path="/admin/login" element={<LoginAdmin />} />

      {/* Panel administrador */}
      <Route
        path="/admin"
        element={
          <PrivateRoute>
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />

        <Route path="agenda" element={<Agenda />} />

        <Route path="reservas" element={<Reservas />} />

        <Route path="clientes" element={<Clientes />} />

        <Route path="servicios" element={<Servicios />} />

        <Route path="profesionales" element={<Profesionales />} />

        <Route path="pagos" element={<Pagos />} />
      </Route>
    </Routes>
  );
}
