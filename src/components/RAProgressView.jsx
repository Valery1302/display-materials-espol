import { useMemo, useState } from 'react';
import { useAcademic } from '../context/AcademicContext';

function getProgressMeta(progress = 0, customStatus) {
  if (progress >= 100) {
    return {
      label: customStatus || 'Completo',
      badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      barClass: 'bg-emerald-500',
      textClass: 'text-emerald-700',
    };
  }
  if (progress >= 50) {
    return {
      label: customStatus || 'En Desarrollo',
      badgeClass: 'text-amber-700 bg-amber-50 border-amber-200',
      barClass: 'bg-amber-500',
      textClass: 'text-amber-700',
    };
  }
  return {
    label: customStatus || 'Alerta Crítica',
    badgeClass: 'text-red-700 bg-red-50 border-red-200',
    barClass: 'bg-red-500',
    textClass: 'text-red-700',
  };
}

function EvidenceBadge({ value, tone = 'slate' }) {
  if (!value) {
    return <span className="text-[11px] text-slate-400 italic">No cargada</span>;
  }

  const isUrl = typeof value === 'string' && value.startsWith('http');
  if (isUrl) {
    return (
      <a
        href={value}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-[#1D4ED8] border border-blue-200 font-medium hover:underline text-[11px] break-all"
      >
        Enlace Canvas LMS
      </a>
    );
  }

  const toneClasses = {
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono font-medium text-[11px] ${toneClasses[tone]}`}
    >
      {value}
    </span>
  );
}

export default function RAProgressView({ onInspectSubject }) {
  const { subjects } = useAcademic();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDegree, setSelectedDegree] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [openHistoryIds, setOpenHistoryIds] = useState([]);
  const [actionBanner, setActionBanner] = useState(null);

  const degrees = useMemo(
    () => ['ALL', ...new Set(subjects.map((s) => s.degree))],
    [subjects]
  );

  const stats = useMemo(() => {
    const total = subjects.length;
    const completed = subjects.filter((s) => (s.progress ?? 0) >= 100).length;
    const inProgress = subjects.filter((s) => {
      const p = s.progress ?? 0;
      return p >= 50 && p < 100;
    }).length;
    const critical = subjects.filter((s) => (s.progress ?? 0) < 50).length;
    const avgProgress =
      total > 0
        ? Math.round(subjects.reduce((acc, s) => acc + (s.progress ?? 0), 0) / total)
        : 0;
    const completedPct = total > 0 ? ((completed / total) * 100).toFixed(1) : '0.0';

    return { total, completed, inProgress, critical, avgProgress, completedPct };
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects.filter((item) => {
      const progress = item.progress ?? 0;
      const matchDegree = selectedDegree === 'ALL' || item.degree === selectedDegree;
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'COMPLETE' && progress >= 100) ||
        (statusFilter === 'IN_PROGRESS' && progress >= 50 && progress < 100) ||
        (statusFilter === 'CRITICAL' && progress < 50);

      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.teacherName.toLowerCase().includes(q) ||
        item.degree.toLowerCase().includes(q) ||
        item.ras.some(
          (ra) =>
            ra.code.toLowerCase().includes(q) ||
            ra.description.toLowerCase().includes(q)
        );

      return matchDegree && matchStatus && matchQuery;
    });
  }, [subjects, searchQuery, selectedDegree, statusFilter]);

  const toggleHistory = (subjectId) => {
    setOpenHistoryIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleNotifyPending = () => {
    const pending = subjects.filter((s) => (s.progress ?? 0) < 100);
    if (pending.length === 0) {
      setActionBanner({
        tone: 'success',
        title: 'Cumplimiento completo',
        detail: 'Todos los cursos en ruta tienen sus evidencias y RA al 100%.',
      });
      return;
    }
    const pendingTeachers = Array.from(new Set(pending.map((s) => s.teacherName)));
    setActionBanner({
      tone: 'info',
      title: `Notificaciones enviadas (${pending.length} curso${pending.length === 1 ? '' : 's'} pendiente${pending.length === 1 ? '' : 's'})`,
      detail: `Se emitieron recordatorios de cierre DAR a: ${pendingTeachers.join(', ')}.`,
    });
  };

  const handleExportEvidence = (subject) => {
    const ev = subject.evidences || {};
    const lines = [
      `REPORTE DE EVIDENCIAS DISPLAY MATERIAL (DAR - ESPOL)`,
      `====================================================`,
      `Asignatura: ${subject.code} - ${subject.name}`,
      `Carrera: ${subject.degree} (${subject.faculty})`,
      `Docente: ${subject.teacherName}`,
      `Avance: ${subject.progress ?? 0}% (${subject.portfolioStatus || 'En Proceso'})`,
      ``,
      `RESULTADOS DE APRENDIZAJE (RA):`,
      ...subject.ras.map((ra) => `- [${ra.code}] (${ra.level}): ${ra.description}`),
      ``,
      `EVIDENCIAS REGISTRADAS:`,
      `- Política del curso: ${ev.coursePolicy || 'No cargada'}`,
      `- Muestra Rendimiento Alto: ${ev.highSample || 'No cargada'}`,
      `- Muestra Rendimiento Medio: ${ev.mediumSample || 'No cargada'}`,
      `- Muestra Rendimiento Bajo: ${ev.lowSample || 'No cargada'}`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Evidencias_${subject.code}.txt`;
    link.click();
    URL.revokeObjectURL(url);

    setActionBanner({
      tone: (subject.progress ?? 0) >= 100 ? 'success' : 'warning',
      title: `Resumen de evidencias exportado: ${subject.code}`,
      detail:
        (subject.progress ?? 0) >= 100
          ? `Se descargó el paquete consolidado de ${subject.name} (100% completo).`
          : `Advertencia: el portafolio está al ${subject.progress ?? 0}%. Se exportó el reporte parcial disponible.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-block text-[10px] bg-blue-50 text-[#1D4ED8] font-bold px-2.5 py-0.5 rounded border border-blue-200 uppercase tracking-wider">
            Fase 03: Seguimiento y Cumplimiento DAR
          </span>
          <h3 className="text-xl font-black text-[#0B2545] uppercase tracking-tight mt-1.5">
            Avance de Resultados de Aprendizaje (RA)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitoreo centralizado de cobertura de RA, evidencias del Display Material y portafolios por asignatura.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[190px] bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-600">Avance Global RA</span>
              <span className="font-mono font-bold text-[#0B2545]">{stats.avgProgress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
                style={{ width: `${stats.avgProgress}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleNotifyPending}
            className="px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#133863] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            Notificar Pendientes
          </button>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {actionBanner && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start justify-between gap-3 ${
            actionBanner.tone === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : actionBanner.tone === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-blue-50 border-blue-200 text-[#0B2545]'
          }`}
        >
          <div>
            <p className="font-bold">{actionBanner.title}</p>
            <p className="mt-0.5 opacity-90">{actionBanner.detail}</p>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="font-bold opacity-60 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 4 KPI Cards (matching DAR reference dashboard) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cursos en Ruta</p>
          <p className="text-3xl font-extrabold text-[#0B2545] mt-1">{stats.total}</p>
          <p className="text-[11px] text-slate-500 mt-1">Asignaturas activas con RA</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Portafolios Entregados
          </p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">
            {stats.completed}{' '}
            <span className="text-xs font-semibold text-slate-400">({stats.completedPct}%)</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Cumplimiento al 100%</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">En Desarrollo</p>
          <p className="text-3xl font-extrabold text-amber-500 mt-1">{stats.inProgress}</p>
          <p className="text-[11px] text-slate-500 mt-1">Avance parcial (50% – 99%)</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Alertas Críticas</p>
          <p className="text-3xl font-extrabold text-red-600 mt-1">{stats.critical}</p>
          <p className="text-[11px] text-slate-500 mt-1">Evidencias faltantes (&lt; 50%)</p>
        </div>
      </div>

      {/* Control de Cobertura de RA container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h4 className="font-bold text-xs uppercase text-[#0B2545] tracking-wider">
              Control de Cobertura de RA
            </h4>
            <p className="text-xs text-slate-500">
              Supervisión de cumplimiento normativo, muestras de rendimiento y exportación de evidencias.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Mostrando <strong className="text-slate-800">{filteredSubjects.length}</strong> de{' '}
            {subjects.length} asignaturas
          </span>
        </div>

        {/* Advanced Filter Bar */}
        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="ra-progress-search" className="block text-xs font-bold text-slate-600 mb-1">
              Buscar por Materia / Docente / Código / RA
            </label>
            <input
              id="ra-progress-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ej. Carlos Mendoza, SOFG1005, RA-2..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div>
            <label htmlFor="ra-progress-degree" className="block text-xs font-bold text-slate-600 mb-1">
              Filtrar por Carrera
            </label>
            <select
              id="ra-progress-degree"
              value={selectedDegree}
              onChange={(e) => setSelectedDegree(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              {degrees.map((deg) => (
                <option key={deg} value={deg}>
                  {deg === 'ALL' ? 'Todas las Carreras' : deg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ra-progress-status" className="block text-xs font-bold text-slate-600 mb-1">
              Filtrar por Estado
            </label>
            <select
              id="ra-progress-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="COMPLETE">Completo (100%)</option>
              <option value="IN_PROGRESS">En Desarrollo (50% - 99%)</option>
              <option value="CRITICAL">Alerta Crítica (&lt; 50%)</option>
            </select>
          </div>
        </div>

        {/* Dynamic Progress Cards */}
        <div className="p-6 space-y-5">
          {filteredSubjects.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-bold text-slate-700">
                No se encontraron portafolios que coincidan con los filtros seleccionados.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDegree('ALL');
                  setStatusFilter('ALL');
                }}
                className="px-4 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-semibold cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            filteredSubjects.map((subject) => {
              const progress = subject.progress ?? 0;
              const meta = getProgressMeta(progress, subject.portfolioStatus);
              const isComplete = progress >= 100;
              const ev = subject.evidences || {};
              const evalCtx = subject.evaluationContext || {};
              const historyOpen = openHistoryIds.includes(subject.id);

              return (
                <div
                  key={subject.id}
                  className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden transition hover:shadow-sm"
                >
                  {/* Card Header */}
                  <div className="bg-slate-50/90 border-b border-slate-200 p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] bg-[#0B2545] text-white font-bold px-2 py-0.5 rounded font-mono">
                          {subject.code}
                        </span>
                        <h4 className="text-sm sm:text-base font-extrabold text-[#0B2545]">
                          {subject.name}
                        </h4>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded border ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Carrera: <strong className="text-slate-700">{subject.degree}</strong> · Docente:{' '}
                        <strong className="text-slate-700">{subject.teacherName}</strong> ·{' '}
                        <span className="text-slate-600">
                          {subject.parallel || 'Par. 1'} / {subject.curriculumLevel || 'Nivel 300-I'}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Progress bar indicator */}
                      <div className="flex items-center gap-2.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                        <div className="w-24 sm:w-28 bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className={`text-xs font-mono font-extrabold ${meta.textClass}`}>
                          {progress}%
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => onInspectSubject?.(subject)}
                          className="px-3 py-1.5 bg-blue-50 text-[#1D4ED8] font-bold rounded-lg border border-blue-200 hover:bg-blue-100 transition cursor-pointer"
                        >
                          Verificar Cobertura
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportEvidence(subject)}
                          className={`px-3 py-1.5 font-bold rounded-lg transition cursor-pointer ${
                            isComplete
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          Exportar Evidencias
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleHistory(subject.id)}
                          className={`px-2.5 py-1.5 rounded-lg border font-semibold transition cursor-pointer ${
                            historyOpen
                              ? 'bg-slate-200 text-slate-800 border-slate-300'
                              : 'bg-white text-slate-500 border-slate-200 hover:text-slate-800'
                          }`}
                        >
                          Histórico
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 3-Column Details Grid */}
                  <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5 text-xs">
                    {/* Column 1: Learning Outcomes (RA) */}
                    <div className="space-y-2 lg:border-r lg:border-slate-100 lg:pr-5">
                      <h5 className="font-bold text-[#0B2545] uppercase tracking-wider text-[11px]">
                        Resultados de Aprendizaje ({subject.ras.length})
                      </h5>
                      <div className="space-y-2">
                        {subject.ras.map((ra) => (
                          <div
                            key={ra.code}
                            className="bg-blue-50/60 p-3 rounded-xl border border-blue-100 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#1D4ED8]">[{ra.code}]</span>
                              <span className="px-2 py-0.5 rounded-full bg-white border border-blue-200 text-[10px] font-bold text-[#0B2545]">
                                Nivel {ra.level}
                              </span>
                            </div>
                            <p className="text-slate-600 italic leading-relaxed text-[11px]">
                              &ldquo;{ra.description}&rdquo;
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 2: Evaluation Context */}
                    <div className="space-y-2 lg:border-r lg:border-slate-100 lg:pr-5">
                      <h5 className="font-bold text-[#0B2545] uppercase tracking-wider text-[11px]">
                        Contexto de la Evaluación
                      </h5>
                      <div className="space-y-2 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                        <p className="text-slate-700">
                          <strong className="text-slate-900">Instrumento:</strong>{' '}
                          {evalCtx.instrument || (
                            <span className="text-slate-400 italic">No especificado</span>
                          )}
                        </p>
                        <p className="text-slate-700">
                          <strong className="text-slate-900">Puntaje Máximo:</strong>{' '}
                          {evalCtx.maxScore || (
                            <span className="text-slate-400 italic">No especificado</span>
                          )}
                        </p>
                        <div className="pt-2 border-t border-slate-200">
                          <strong className="text-slate-900 block mb-0.5">
                            Justificación Pedagógica:
                          </strong>
                          <p className="text-slate-600 italic leading-relaxed text-[11px]">
                            {evalCtx.justification || (
                              <span className="text-slate-400">Pendiente de registro por el docente.</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Column 3: Evidences & Samples */}
                    <div className="space-y-2">
                      <h5 className="font-bold text-[#0B2545] uppercase tracking-wider text-[11px]">
                        Evidencias y Muestras (Display Material)
                      </h5>
                      <div className="space-y-2.5 bg-slate-50/50 p-3.5 rounded-xl border border-slate-200">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-slate-600">Política de Curso:</span>
                          <div>
                            <EvidenceBadge value={ev.coursePolicy} tone="slate" />
                          </div>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-emerald-800">
                            Muestra Rendimiento Alto:
                          </span>
                          <div>
                            <EvidenceBadge value={ev.highSample} tone="emerald" />
                          </div>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-amber-800">
                            Muestra Rendimiento Medio:
                          </span>
                          <div>
                            <EvidenceBadge value={ev.mediumSample} tone="amber" />
                          </div>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-red-800">
                            Muestra Rendimiento Bajo:
                          </span>
                          <div>
                            <EvidenceBadge value={ev.lowSample} tone="red" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Audit History */}
                  {historyOpen && (
                    <div className="px-5 py-4 bg-slate-50 border-t border-slate-200">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B2545] mb-2">
                        Historial de Auditoría — {subject.code}
                      </p>
                      <ul className="space-y-1.5 text-xs">
                        {(subject.auditHistory || []).map((entry, idx) => (
                          <li key={`${subject.id}-hist-${idx}`} className="flex items-start gap-2.5">
                            <span className="font-mono text-[11px] font-bold text-[#1D4ED8] shrink-0">
                              {entry.date}
                            </span>
                            <span className="text-slate-600">{entry.event}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
