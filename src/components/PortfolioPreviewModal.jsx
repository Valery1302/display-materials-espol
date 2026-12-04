export default function PortfolioPreviewModal({
  isOpen,
  onClose,
  onSubmitFinal,
  subject,
  selectedRA,
  baseConfirmed,
  evaluationContext,
  evidences,
  linkedActivity,
}) {
  if (!isOpen || !subject) return null;

  const missingItems = [];
  if (!baseConfirmed) missingItems.push('Confirmación de datos académicos base');
  if (!evaluationContext.instrument?.trim()) missingItems.push('Instrumento de medición');
  if (!evaluationContext.maxScore?.trim()) missingItems.push('Puntaje máximo');
  if (!evaluationContext.justification?.trim()) missingItems.push('Estrategia pedagógica y contribución al RA');
  if (!evidences.highSample) missingItems.push('Muestra de rendimiento Alto');
  if (!evidences.mediumSample) missingItems.push('Muestra de rendimiento Medio');
  if (!evidences.lowSample) missingItems.push('Muestra de rendimiento Bajo');

  const hasIssues = missingItems.length > 0;

  const evidenceRows = [
    { label: 'Política del Curso', value: evidences.coursePolicy },
    { label: 'Muestra Rendimiento Alto', value: evidences.highSample },
    { label: 'Muestra Rendimiento Medio', value: evidences.mediumSample },
    { label: 'Muestra Rendimiento Bajo', value: evidences.lowSample },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B2545] text-white px-6 py-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold uppercase tracking-wide">
              Vista Previa del Portafolio Consolidado
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Auditoría visual interna previa al registro del Display Material (DM-EJE-07)
            </p>
          </div>
          <span className="text-[10px] bg-white/15 text-blue-100 border border-white/20 font-mono px-2.5 py-1 rounded-lg shrink-0">
            Vista de Calidad Visual
          </span>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          {hasIssues ? (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl space-y-1.5">
              <p className="font-bold">
                Alerta: Se detectaron secciones incompletas que bloquearán la entrega definitiva:
              </p>
              <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                {missingItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-semibold">
              Validación completa: todas las secciones obligatorias y las 3 muestras están listas para envío a DAR.
            </div>
          )}

          {/* Academic summary */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Asignatura</span>
              <strong className="text-slate-900">
                {subject.code} — {subject.name}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Docente</span>
              <strong className="text-slate-900">{subject.teacherName}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Resultado de Aprendizaje
              </span>
              <strong className="text-[#1D4ED8]">
                {selectedRA ? `${selectedRA.code} (Nivel ${selectedRA.level})` : 'No seleccionado'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Instrumento / Puntaje
              </span>
              <strong className="text-slate-900">
                {evaluationContext.instrument?.trim() || 'No especificado'}
                {evaluationContext.maxScore?.trim() ? ` · ${evaluationContext.maxScore}` : ''}
              </strong>
            </div>
            {linkedActivity && (
              <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Actividad Canvas LMS Vinculada
                </span>
                <strong className="text-slate-800">{linkedActivity.name}</strong>
              </div>
            )}
          </div>

          {/* Justification */}
          <div className="space-y-1">
            <span className="font-bold text-slate-500 block uppercase text-[10px]">
              Estrategia Pedagógica Sustentada:
            </span>
            <p className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 italic leading-relaxed">
              {evaluationContext.justification?.trim() || 'Sin justificación registrada todavía.'}
            </p>
          </div>

          {/* Evidences */}
          <div className="space-y-2">
            <span className="font-bold text-slate-500 block uppercase text-[10px]">
              Archivos y Evidencias Adjuntas:
            </span>
            <div className="space-y-2">
              {evidenceRows.map((row) => {
                const isUrl = typeof row.value === 'string' && row.value.startsWith('http');
                return (
                  <div
                    key={row.label}
                    className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="font-semibold text-slate-700">{row.label}:</span>
                    {!row.value ? (
                      <span className="text-red-600 italic font-medium">Faltante</span>
                    ) : isUrl ? (
                      <a
                        href={row.value}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#1D4ED8] hover:underline font-medium break-all"
                      >
                        Canvas: {row.value}
                      </a>
                    ) : (
                      <span className="font-mono text-emerald-700 font-semibold">{row.value}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold text-xs transition cursor-pointer"
          >
            Cerrar y Volver a Edición
          </button>
          <button
            type="button"
            onClick={onSubmitFinal}
            className="px-5 py-2 rounded-xl bg-[#0B2545] hover:bg-[#133863] text-white font-bold text-xs transition shadow-xs cursor-pointer"
          >
            Finalizar y Enviar Portafolio
          </button>
        </div>
      </div>
    </div>
  );
}
