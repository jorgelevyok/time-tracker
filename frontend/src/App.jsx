/**
 * Componente raíz.
 * Envuelve las rutas con el router y el proveedor de autenticación.
 */
import { BrowserRouter } from "react-router-dom"
import { AuthProvider } from "./context/AuthProvider.jsx"
import AppRouter from "./routes/AppRouter.jsx"

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
