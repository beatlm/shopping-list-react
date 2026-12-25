export function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
      <div className="w-8 h-8 border-[3px] border-fill border-t-secondary rounded-full animate-spin"></div>
      <p className="muted">Cargando tus tiendas...</p>
    </div>
  );
}

export default Loading;
