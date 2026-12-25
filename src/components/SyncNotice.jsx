import { useEffect, useState, useSyncExternalStore } from "react";

function subscribe(onChange) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

// Avisa si no hay conexión o si los cambios tardan en enviarse (mala cobertura)
export function SyncNotice({ pending }) {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [pending]);

  let message = "";
  if (!online && pending) message = "Sin conexión. Cambios guardados, pendientes de enviar.";
  else if (!online) message = "Sin conexión. Puedes seguir usando la lista.";
  else if (slow) message = "Cambios guardados, pendientes de enviar…";

  return (
    <div role="status">
      {message && (
        <p className="flex items-center justify-center gap-2 px-4 pb-2 text-[13px] muted">
          <span className="w-2 h-2 shrink-0 rounded-full bg-[#ff9500]" />
          {message}
        </p>
      )}
    </div>
  );
}

export default SyncNotice;
