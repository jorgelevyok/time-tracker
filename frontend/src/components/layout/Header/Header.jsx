import { LogOut, User } from "lucide-react"
import { useNavigate } from "react-router-dom"
import Button from "../../form/Button/Button.jsx"
import Logo from "../../ui/Logo/Logo.jsx"
import "./Header.css"

function Header({ userName }) {
  const navigate = useNavigate()

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <Logo />
        <p className="app-header__title">Time Tracker.</p>
      </div>

      <div className="app-header__actions">
        <div className="app-header__user">
          <User aria-hidden="true" size={16} strokeWidth={2.25} />
          <span>{userName}</span>
        </div>
        <Button
          className="app-header__logout"
          type="button"
          aria-label="Cerrar sesión"
          onClick={() => navigate("/login")}
        >
          <LogOut aria-hidden="true" size={16} strokeWidth={2.25} />
        </Button>
      </div>
    </header>
  )
}

export default Header
