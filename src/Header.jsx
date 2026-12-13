import "./header.css";

function Header({ user, onOpenLogin, onOpenRegister, onLogout }) {
  console.log("Contenu exact de user :", user);
  return (
    <header>
      <div className="left">Culture Express</div>

      <div className="right">
        {user ? (
          <>
            <span className="nav">Connecté : {user.name ?? user.email}</span>
            <button type="button" className="nav" onClick={onLogout}>
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <button type="button" className="nav" onClick={onOpenLogin}>
              Se connecter
            </button>
            <button type="button" className="nav" onClick={onOpenRegister}>
              S&apos;inscrire
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;