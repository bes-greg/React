import { useLocation } from "react-router";
import { useState, useEffect, useRef } from "react";
import "./Search.css";
import Button from "../components/layout/Buttons/Button";
import PetitButton from "../components/layout/Buttons/PetitButton";

const DUREE_MS = 10 * 60 * 1000;

function formater(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const sec = String(totalSec % 60).padStart(2, "0");
    return `${min}:${sec}`;
}

export default function Search() {
    const location = useLocation();
    const { theme, id } = location.state || {};
    console.log("Theme:", theme, "ID:", id);
    const [restantMs, setRestantMs] = useState(DUREE_MS);
    const [enCours, setEnCours] = useState(false);
    const finAtRef = useRef(null);

    useEffect(() => {
        if (!enCours) return;
        finAtRef.current = Date.now() + restantMs;

        const id = setInterval(() => {
            const diff = finAtRef.current - Date.now();
            if (diff <= 0) {
                setRestantMs(0);
                setEnCours(false);
            } else {
                setRestantMs(diff);
            }
        }, 250);

        return () => clearInterval(id);
    }, [enCours]);

    return (
        <main>
            <h1>Thème : {theme}</h1>
            <div>
                {formater(restantMs)} {enCours ? "(En cours)" : "(En pause)"}
            </div>

            <Button
                onClick={() => setEnCours((prev) => !prev)}
                text={enCours ? "Pause" : "Démarrer"}
                disabled={restantMs === 0}
            />

            <PetitButton
                onClick={() => setRestantMs(DUREE_MS)}
                text="Réinitialiser"
                disabled={enCours}
            />
        </main>
    );
}
