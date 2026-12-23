/**
 * Pantalla de registro.
 * Valida nombre, email y contraseña, crea la cuenta y entra al dashboard.
 */
import { ArrowRight, Mail, User } from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import stackedLabelsUrl from "../../assets/images/decorations/stacked-labels.png";
import Button from "../../components/form/Button/Button.jsx";
import Input from "../../components/form/Input/Input.jsx";
import PasswordInput from "../../components/form/PasswordInput/PasswordInput.jsx";
import DecorativeChart from "../../components/ui/DecorativeChart/DecorativeChart.jsx";
import DecorativeChecklist from "../../components/ui/DecorativeChecklist/DecorativeChecklist.jsx";
import DecorativeNote from "../../components/ui/DecorativeNote/DecorativeNote.jsx";
import Loader from "../../components/ui/Loader/Loader.jsx";
import Logo from "../../components/ui/Logo/Logo.jsx";
import PaperBackground from "../../components/ui/PaperBackground/PaperBackground.jsx";
import { useAuth } from "../../context/auth-context.js";
import {
  email,
  focusFirstInvalid,
  isValid,
  maxLength,
  minLength,
  required,
  validate,
} from "../../utils/validate.js";
import "../Login/Login.css";

const registerSchema = {
  displayName: [
    required("Ingresá tu nombre."),
    maxLength(60, "El nombre puede tener hasta 60 caracteres."),
  ],
  email: [required("Ingresá tu correo electrónico."), email()],
  password: [
    required("Ingresá tu contraseña."),
    minLength(8, "La contraseña debe tener al menos 8 caracteres."),
  ],
};

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const isSubmittingRef = useRef(false);
  const [displayName, setDisplayName] = useState("");
  const [emailValue, setEmailValue] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearError(field) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmittingRef.current) return;

    const nextErrors = validate(
      { displayName, email: emailValue, password },
      registerSchema,
    );
    setErrors(nextErrors);

    if (!isValid(nextErrors)) {
      focusFirstInvalid(nextErrors, {
        displayName: nameRef,
        email: emailRef,
        password: passwordRef,
      });
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setFormError("");

    try {
      await register({
        user_display_name: displayName.trim(),
        user_email: emailValue.trim(),
        user_password: password,
      });
      navigate("/dashboard");
    } catch (error) {
      setFormError(error.message || "No se pudo crear la cuenta.");
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <PaperBackground>
      <main className="login-page">
        <div className="login-decor login-decor--note">
          <DecorativeNote />
        </div>

        <div className="login-decor login-decor--checklist">
          <DecorativeChecklist />
        </div>

        <div className="login-decor login-decor--tags">
          <img
            className="login-decor__labels"
            src={stackedLabelsUrl}
            alt=""
            width="1122"
            height="1402"
          />
        </div>

        <div className="login-decor login-decor--chart">
          <DecorativeChart />
        </div>

        <div className="login-column">
          <header className="login-brand">
            <Logo />
            <h1 className="login-brand__title">
              <span className="login-brand__highlight" aria-hidden="true" />
              <span className="login-brand__word">Time Tracker</span>
            </h1>
            <p className="login-brand__tagline">
              <span className="login-brand__rule" aria-hidden="true" />
              Cada minuto cuenta.
              <span className="login-brand__rule" aria-hidden="true" />
            </p>
          </header>

          <form
            className="login-card"
            method="post"
            action="#"
            noValidate
            onSubmit={handleSubmit}
          >
            <h2 className="login-card__title">Crear cuenta</h2>

            {formError ? (
              <p className="login-card__error" role="alert">
                {formError}
              </p>
            ) : null}

            <div className="login-card__fields">
              <Input
                inputRef={nameRef}
                id="displayName"
                name="displayName"
                type="text"
                label="Nombre"
                placeholder="Tu nombre"
                autoComplete="name"
                value={displayName}
                disabled={isSubmitting}
                error={errors.displayName}
                icon={<User aria-hidden="true" size={20} strokeWidth={2} />}
                onChange={(event) => {
                  setDisplayName(event.target.value);
                  clearError("displayName");
                }}
              />

              <Input
                inputRef={emailRef}
                id="email"
                name="email"
                type="email"
                label="Correo electrónico"
                placeholder="nombre@email.com"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck="false"
                value={emailValue}
                disabled={isSubmitting}
                error={errors.email}
                icon={<Mail aria-hidden="true" size={20} strokeWidth={2} />}
                onChange={(event) => {
                  setEmailValue(event.target.value);
                  clearError("email");
                }}
              />

              <PasswordInput
                inputRef={passwordRef}
                id="password"
                name="password"
                label="Contraseña"
                autoComplete="new-password"
                value={password}
                disabled={isSubmitting}
                error={errors.password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearError("password");
                }}
              />
            </div>

            <Button
              className="login-card__submit"
              type="submit"
              isLoading={isSubmitting}
              loadingLabel="Creando"
            >
              Registrarme
              <ArrowRight aria-hidden="true" size={22} strokeWidth={2.25} />
            </Button>

            <p className="login-card__switch">
              ¿Ya tenés cuenta? <Link to="/login">Iniciar sesión</Link>
            </p>
            <p className="login-card__footnote">Menos desorden. Más tiempo.</p>
          </form>
        </div>
      </main>
      {isSubmitting ? <Loader label="Creando" /> : null}
    </PaperBackground>
  );
}

export default Register;
