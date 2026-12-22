import { Navigate, Route, Routes } from "react-router-dom"
import Loader from "../components/ui/Loader/Loader.jsx"
import { useAuth } from "../context/auth-context.js"
import Dashboard from "../pages/Dashboard/Dashboard.jsx"
import Login from "../pages/Login/Login.jsx"
import Register from "../pages/Register/Register.jsx"

function GuestRoute({ children }) {
  const { user, ready } = useAuth()

  if (!ready) return <Loader label="Cargando" />
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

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
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default AppRouter
