import { BackIcon } from "./icons";
import SyncNotice from "./SyncNotice";

export function Header({ title, onBack, pending = false, children }) {
  return (
    <header className="sticky top-0 z-20 bg-white dark:bg-slate-800 shadow-soft pt-[env(safe-area-inset-top)]">
      <div className="max-w-4xl mx-auto h-14 px-2 flex items-center gap-2">
        {onBack ? (
          <button type="button" onClick={onBack} className="icon-button" aria-label="Volver a las tiendas">
            <BackIcon />
          </button>
        ) : (
          <img src="/icon-192.png" alt="" className="w-9 h-9 ml-2 rounded-lg" />
        )}
        <h1 className="flex-1 min-w-0 truncate text-xl font-bold">{title}</h1>
        {children}
      </div>
      <SyncNotice pending={pending} />
    </header>
  );
}

export default Header;
