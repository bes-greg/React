import { useState } from "react";
import "./header.css";

function Header() {
  const [count, setCount] = useState(0);

  return (
    <>
      <header>
        <div class="left">Culture Express</div>
        <div class="right">
          <a class="nav" href="account/login.php">
            Se connecter
          </a>
          <a class="nav" href="account/register.php">
            S'inscrire
          </a>
        </div>
      </header>
    </>
  );
}

export default Header;
