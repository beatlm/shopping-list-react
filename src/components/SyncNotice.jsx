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
        <p className="px-4 py-2 text-center text-sm bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100">
          {message}
        </p>
      )}
    </div>
  );
}

export default SyncNotice;
