import { useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router";
import Header from "./components/layout/Header/Header";
import LoginView from "./pages/LoginView";
import Register from "./pages/RegisterView";
import Roll from "./pages/Roll";
import Search from "./pages/Search";
import "./App.css";

function getStoredUser() {
  const storedUser = localStorage.getItem("user");
  if (!storedUser) return null;

  try {
    const user = JSON.parse(storedUser);
    return user && typeof user === "object" ? user : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

function AppContent() {
  const [user, setUser] = useState(getStoredUser);
  const navigate = useNavigate();

  function handleAuthenticated(user) {
    setUser(user);
    localStorage.setItem("user", JSON.stringify(user));
    navigate("/");
  }

  return (
    <>
      <Header
        user={user}
        onLogout={() => {
          setUser(null);
          localStorage.removeItem("user");
          navigate("/login");
        }}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <div>
                <h1>Bienvenue sur Culture Express !</h1>
                <Roll />
              </div>
            }
          />
          <Route
            path="/login"
            element={
              <LoginView onLoggedIn={handleAuthenticated} />
            }
          />
          <Route
            path="/register"
            element={
              <Register onRegistered={handleAuthenticated} />
            }
          />

          <Route path="/search" element={<Search />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
