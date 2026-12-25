import { useEffect } from "react";

// Aviso temporal con opción de deshacer
export function Toast({ message, onUndo, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      role="status"
      className="slideUp flex items-center gap-2 mb-2 pl-4 pr-1 rounded-xl bg-gray-800 text-white dark:bg-slate-600 shadow-lg"
    >
      <p className="flex-1 min-w-0 truncate">{message}</p>
      <button type="button" onClick={onUndo} className="px-3 py-3 font-semibold text-brand-200">
        Deshacer
      </button>
    </div>
  );
}

export default Toast;
