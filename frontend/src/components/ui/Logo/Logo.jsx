/**
 * Logotipo de Time Tracker.
 */
import logoUrl from "../../../assets/images/timer-clock-logo.png";
import "./Logo.css";

function Logo() {
  return (
    <div className="clock-logo">
      <img
        className="clock-logo__image"
        src={logoUrl}
        alt="Logotipo de Time Tracker"
        width="745"
        height="1029"
      />
    </div>
  );
}

export default Logo;
