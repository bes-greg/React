import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../services/client";
import "./Roll.css";
import Button from "../components/layout/Buttons/Button";
import PetitButton from "../components/layout/Buttons/PetitButton";

const DECOY_THEMES = [
  "One Piece",
  "Le Débarquement de Normandie",
  "Le Mont Fuji",
  "La relativité d'Einstein",
  "Michael Jackson",
  "Inception",
  "Les pyramides de Gizeh",
  "Les Jeux Olympiques de Paris 2024",
  "Léonard de Vinci",
  "Venise",
];

const ITEM_HEIGHT = 60;
const WINNING_INDEX = 25;
const SPIN_DURATION = 3500;

export default function Roll() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [reelItems, setReelItems] = useState([
    <button onClick={handleClick} id="spin-btn" disabled={isSpinning}>
      {isSpinning ? "Tirage..." : "Piocher"}
    </button>,
  ]);
  const [winner, setWinner] = useState(null);
  const [offsetY, setOffsetY] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  async function handleClick(e) {
    const zoneBtns = document.getElementById("zoneBtns");
    zoneBtns.style.display = "none";
    e.preventDefault();
    if (isSpinning) return;

    setError("");
    setIsSpinning(true);

    try {
      const data = await api.rollTheme();
      const sujet = data.sujet;
      const winner = data.sujet.nom;
      setIsAnimating(false);
      setOffsetY(0);

      const newReel = Array.from({ length: WINNING_INDEX + 2 }, (_, i) =>
        i === WINNING_INDEX
          ? winner
          : DECOY_THEMES[Math.floor(Math.random() * DECOY_THEMES.length)],
      );
      setReelItems(newReel);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
          setOffsetY(WINNING_INDEX * ITEM_HEIGHT);
        });
      });

      setTimeout(() => {
        setIsSpinning(false);
        zoneBtns.style.display = "flex";
        setWinner(sujet);
      }, SPIN_DURATION);
    } catch (err) {
      setError(err.message || "Erreur de connexion");
      setIsSpinning(false);
    }
  }

  async function goSearch() {
    navigate("/search", {
      state: { theme: winner.nom, id: winner.id },
    });
  }

  return (
    <div className="roulette-container">
      <div className="slot">
        <div className="slot-window">
          <div
            id="slot-machine"
            className="slot-reel"
            style={{
              transform: `translateY(-${offsetY}px)`,
              transition: isAnimating
                ? `transform ${SPIN_DURATION}ms cubic-bezier(0.12, 0.85, 0.2, 1)`
                : "none",
            }}
          >
            {reelItems.map((theme, index) => (
              <div key={index} className="slot-item">
                {theme}
              </div>
            ))}
          </div>
        </div>
        <div id="zoneBtns">
          <PetitButton
            onClick={handleClick}
            text={isSpinning ? "Tirage..." : "Relancer"}
          />
          <Button onClick={goSearch} text="Commencer la phase de recherche" />
        </div>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
