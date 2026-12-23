/**
 * Rutas de la aplicación.
 * Login y registro son para invitados; el dashboard exige sesión.
 */
import { Navigate, Route, Routes } from "react-router-dom"
import Loader from "../components/ui/Loader/Loader.jsx"
import { useAuth } from "../context/auth-context.js"
import Dashboard from "../pages/Dashboard/Dashboard.jsx"
import Login from "../pages/Login/Login.jsx"
import Register from "../pages/Register/Register.jsx"

/** Si ya hay sesión, manda al dashboard. Si todavía se está cargando, muestra el loader. */
function GuestRoute({ children }) {
  const { user, ready } = useAuth()

  if (!ready) return <Loader label="Cargando" />
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

/** Si no hay sesión, manda al login. */
function ProtectedRoute({ children }) {
  const { user, ready } = useAuth()

  if (!ready) return <Loader label="Cargando" />
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      {/* Cualquier otra ruta vuelve al login. */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default AppRouter
