import { useEffect, useState } from "react";
import { MoreIcon } from "./icons";

// Menú ⋯ con acciones secundarias: options = [{ label, onSelect, danger }]
export function Menu({ label, options }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="icon-button"
        aria-label={label}
        aria-expanded={open}
      >
        <MoreIcon />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-30 min-w-[13rem] py-1 rounded-xl bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 shadow-lg">
            {options.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => {
                  setOpen(false);
                  option.onSelect();
                }}
                className={`block w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-slate-600 ${
                  option.danger ? "text-red-600 dark:text-red-300" : ""
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Menu;
