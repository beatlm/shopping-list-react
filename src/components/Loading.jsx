export function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
      <div className="w-12 h-12 border-4 border-brand-100 border-t-brand-600 rounded-full animate-spin"></div>
      <p className="muted font-medium">Cargando tus tiendas...</p>
    </div>
  );
}

export default Loading;
