import { useState } from "react";
import { api } from "../api/client";



export default function Roll() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
async function handleClick(e) {
    e.preventDefault(); 
    setError("");
    try {
      setLoading(true);
      const data = await api.rollTheme();
    } catch (err) {
      setError(err.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  }
  return (
      <div className="roulette-container">
    <div className="slot">
      <div id="slot-machine" className="slot-reel">
      <div className="slot-item">Clique sur "Piocher" !</div>
    </div>
    <button onClick={handleClick} id="spin-btn">Piocher un sujet</button>
    </div>
    </div>
  );
}