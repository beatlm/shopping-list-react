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
      className="slideUp flex items-center gap-2 mb-2 pl-5 pr-2 rounded-full bg-popover shadow-[0_4px_24px_rgba(0,0,0,0.18)]"
    >
      <p className="flex-1 min-w-0 truncate">{message}</p>
      <button type="button" onClick={onUndo} className="px-3 py-3 font-semibold text-tint">
        Deshacer
      </button>
    </div>
  );
}

export default Toast;
