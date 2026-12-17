import "./Button.css";

export default function Button({ onClick, text }) {
  return (
    <button onClick={onClick} id="btn">
      {text}
    </button>
  );
}
