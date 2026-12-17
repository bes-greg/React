import "./Header.css";

import { Link } from "react-router";

export default function Header({ user, onLogout }) {
  return (
    <header>
      <Link className="left nav" to="/">
        Culture Express
      </Link>

      {user ? (
        <nav className="right">
          <button className="nav" onClick={onLogout}>
            Déconnexion
          </button>
        </nav>
      ) : (
        <nav className="right">
          <Link className="nav" to="/login">
            Connexion
          </Link>
          <Link className="nav" to="/register">
            Inscription
          </Link>
        </nav>
      )}
    </header>
  );
}
