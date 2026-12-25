import { useEffect, useRef, useState } from "react";
import { BackIcon } from "./icons";
import SyncNotice from "./SyncNotice";

// Barra superior con título grande. Al bajar, el título pasa a la barra.
export function Header({ title, onBack, pending = false, children }) {
  const largeTitle = useRef(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setCollapsed(!entry.isIntersecting),
      { rootMargin: "-56px 0px 0px 0px" }
    );
    observer.observe(largeTitle.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        className={`translucent sticky top-0 z-20 pt-[env(safe-area-inset-top)] border-b-[0.5px] ${
          collapsed ? "border-separator" : "border-transparent"
        }`}
      >
        <div className="max-w-2xl mx-auto h-11 px-2 grid grid-cols-[1fr_minmax(0,auto)_1fr] items-center">
          <div>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center h-11 pr-2 text-tint active:opacity-40 transition-opacity"
                aria-label="Volver a las tiendas"
              >
                <BackIcon />
                Tiendas
              </button>
            )}
          </div>
          <p
            aria-hidden="true"
            className={`truncate font-semibold transition-opacity ${collapsed ? "" : "opacity-0"}`}
          >
            {title}
          </p>
          <div className="flex justify-end">{children}</div>
        </div>
        <SyncNotice pending={pending} />
      </header>
      <h1
        ref={largeTitle}
        className="w-full max-w-2xl mx-auto px-5 pt-1 pb-2 text-[34px] leading-tight font-bold tracking-tight break-words"
      >
        {title}
      </h1>
    </>
  );
}

export default Header;
