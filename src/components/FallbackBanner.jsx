export default function FallbackBanner({ message, onRetry, onDismiss }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 text-amber-950 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="inline-block px-2 py-0.5 text-[11px] font-bold uppercase rounded bg-amber-200 text-amber-900">
            Contingencia · Fallback UI
          </span>
          <p className="text-sm font-bold">Aviso de disponibilidad de datos institucionales</p>
        </div>
        <p className="text-xs text-amber-900/90 leading-relaxed">
          {message ||
            'No se pudo completar la consulta en tiempo real. La interfaz mantiene un estado seguro sin interrumpir la navegación.'}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-3.5 py-2 rounded-xl bg-[#0B2545] hover:bg-[#133863] text-white text-xs font-semibold transition cursor-pointer"
          >
            Reintentar
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="px-3 py-2 rounded-xl bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-semibold transition cursor-pointer"
          >
            Ocultar
          </button>
        )}
      </div>
    </div>
  );
}