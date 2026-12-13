import { useState } from "react";
import Header from "./Header";
import LoginView from "./pages/LoginView";
import Register from "./pages/RegisterView";
import Roll from "./pages/Roll";
import "./App.css";

export default function App() {
  const [step, setStep] = useState("game"); // "login" | "register" | "game" | "quiz"
  const [user, setUser] = useState(null);
  const [themeId, setThemeId] = useState(null);

  return (
    <>
      <Header
        user={user}
        onOpenLogin={() => setStep("login")}
        onOpenRegister={() => setStep("register")}
        onLogout={() => {
          setUser(null);
          setStep("login");
        }}
      />

      <main>
        {step === "login" && (
          <LoginView
            onLoggedIn={(u) => {
              setUser(u);
              setStep("game");
            }}
          />
        )}

        {step === "register" && (
          <Register
            onRegistered={(u) => {
              setUser(u);
              setStep("game");
            }}
          />
        )}

        {step === "game" && (
          <div>
            <h1>Bienvenue sur Culture Express !</h1>
            <Roll />
          </div>
        )}

        
      </main>
    </>
  );
}