import "./PetitButton.css";

export default function PetitButton({ onClick, text }) {
  return (
    <button onClick={onClick} id="petit-btn">
      {text}
    </button>
  );
}
