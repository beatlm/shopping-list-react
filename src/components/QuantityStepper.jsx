import { useState } from "react";

const parse = (text) => {
  const number = parseInt(text, 10);
  return number >= 1 ? number : null;
};

// Cantidad con − y +. El número también se puede escribir, y dejar vacío mientras tanto.
// live: avisa en cada pulsación; si no, al terminar de escribir.
export function QuantityStepper({ value, onChange, label, live = false }) {
  const [draft, setDraft] = useState(null);

  const commit = (number) => {
    setDraft(null);
    if (number && number !== value) onChange(number);
  };

  const step = (amount) => commit(Math.max(1, (parse(draft) ?? value) + amount));

  // Evita que el botón quite el foco y cierre el teclado
  const keepFocus = (e) => e.preventDefault();

  return (
    <div className="flex items-center shrink-0 rounded-full bg-fill">
      <button
        type="button"
        onMouseDown={keepFocus}
        onClick={() => step(-1)}
        disabled={draft === null && value <= 1}
        className="w-9 h-11 text-xl text-tint disabled:text-secondary disabled:opacity-40 active:opacity-40"
        aria-label={`Quitar uno: ${label}`}
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={draft ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const text = e.target.value.replace(/\D/g, "").slice(0, 5);
          setDraft(text);
          if (live && parse(text)) onChange(parse(text));
        }}
        onBlur={() => commit(parse(draft))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !live) e.target.blur();
        }}
        style={{ width: `${Math.max(2, String(draft ?? value).length + 1)}ch` }}
        className="h-11 bg-transparent text-center text-[17px] tabular-nums rounded-lg focus:outline-none focus:ring-2 focus:ring-tint"
        aria-label={`Cantidad: ${label}`}
      />
      <button
        type="button"
        onMouseDown={keepFocus}
        onClick={() => step(1)}
        className="w-9 h-11 text-xl text-tint active:opacity-40"
        aria-label={`Añadir uno: ${label}`}
      >
        +
      </button>
    </div>
  );
}

export default QuantityStepper;
