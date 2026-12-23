/**
 * Overlay de carga a pantalla completa.
 * Se monta en document.body para quedar por encima del resto de la UI.
 */
import { createPortal } from "react-dom";
import logoUrl from "../../../assets/images/timer-clock-logo.png";
import "./Loader.css";

function Loader({ label = "Ingresando" }) {
  return createPortal(
    <div className="screen-loader" role="status" aria-live="polite">
      <div className="screen-loader__card">
        <img
          className="screen-loader__logo"
          src={logoUrl}
          alt=""
          width="745"
          height="1029"
        />
        <p className="screen-loader__label">{label}</p>
        <div className="screen-loader__track" aria-hidden="true">
          <span className="screen-loader__bar" />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default Loader;
