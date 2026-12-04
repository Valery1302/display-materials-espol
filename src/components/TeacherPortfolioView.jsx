import { useMemo, useRef, useState } from 'react';
import { useAcademic } from '../context/AcademicContext';
import PortfolioPreviewModal from './PortfolioPreviewModal';

const SAMPLE_CARDS = [
  {
    key: 'highSample',
    label: 'Rendimiento Alto (Examen/Trabajo)',
    pillClass: 'text-emerald-700 bg-emerald-100',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700',
    activeBorder: 'border-emerald-300 bg-emerald-50/40',
    ringClass: 'focus:ring-emerald-500',
  },
  {
    key: 'mediumSample',
    label: 'Rendimiento Medio (Examen/Trabajo)',
    pillClass: 'text-amber-700 bg-amber-100',
    btnClass: 'bg-amber-600 hover:bg-amber-700',
    activeBorder: 'border-amber-300 bg-amber-50/40',
    ringClass: 'focus:ring-amber-500',
  },
  {
    key: 'lowSample',
    label: 'Rendimiento Bajo (Examen/Trabajo)',
    pillClass: 'text-red-700 bg-red-100',
    btnClass: 'bg-red-600 hover:bg-red-700',
    activeBorder: 'border-red-300 bg-red-50/40',
    ringClass: 'focus:ring-red-500',
  },
];

const isUrlString = (val) => typeof val === 'string' && val.startsWith('http');

function PortfolioSubjectEditor({ subject }) {
  const { saveSubjectPortfolio, requestBaseDataAdjustment } = useAcademic();

  const [selectedRACode, setSelectedRACode] = useState(subject.ras[0]?.code || '');
  const [baseConfirmed, setBaseConfirmed] = useState(
    Boolean(subject.baseConfirmed || (subject.progress ?? 0) >= 100)
  );
  const [showAdjustForm, setShowAdjustForm] = useState(false);
  const [adjustNote, setAdjustNote] = useState('');

  const [coursePolicy, setCoursePolicy] = useState(subject.evidences?.coursePolicy || '');
  const [samples, setSamples] = useState({
    highSample: subject.evidences?.highSample || '',
    mediumSample: subject.evidences?.mediumSample || '',
    lowSample: subject.evidences?.lowSample || '',
  });
  const [linkInputs, setLinkInputs] = useState({
    highSample: isUrlString(subject.evidences?.highSample) ? subject.evidences.highSample : '',
    mediumSample: isUrlString(subject.evidences?.mediumSample) ? subject.evidences.mediumSample : '',
    lowSample: isUrlString(subject.evidences?.lowSample) ? subject.evidences.lowSample : '',
  });

  const [instrument, setInstrument] = useState(subject.evaluationContext?.instrument || '');
  const [maxScore, setMaxScore] = useState(subject.evaluationContext?.maxScore || '');
  const [justification, setJustification] = useState(subject.evaluationContext?.justification || '');
  const [notes, setNotes] = useState(subject.evaluationContext?.notes || '');

  const [inspectedActivityId, setInspectedActivityId] = useState(null);
  const [linkedActivity, setLinkedActivity] = useState(subject.linkedActivity || null);

  const [feedback, setFeedback] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const policyInputRef = useRef(null);
  const sampleInputRefs = useRef({});

  const selectedRA = useMemo(
    () => subject.ras.find((ra) => ra.code === selectedRACode) || subject.ras[0] || null,
    [subject.ras, selectedRACode]
  );

  // Flatten Canvas activities from subject.canvasModules
  const canvasActivities = useMemo(() => {
    return (subject.canvasModules || []).flatMap((mod, modIdx) =>
      (mod.activities || []).map((act, actIdx) => {
        const isComplete = mod.status === 'Publicado' && actIdx % 2 === 0;
        return {
          ...act,
          moduleTitle: mod.title,
          moduleStatus: mod.status,
          statement: `Evidencia evaluativa correspondiente a "${act.name}" dentro de ${mod.title}, alineada directamente con ${act.alignedRA}.`,
          rubric: isComplete
            ? `Rúbrica Institucional ESPOL (${act.type} · Criterios alineados a ${act.alignedRA})`
            : 'No vinculada en Canvas',
          gradedStudents: 28 + ((modIdx + actIdx) * 4),
          completeness: isComplete ? 'Completa' : 'Falta Rúbrica',
        };
      })
    );
  }, [subject.canvasModules]);

  const inspectedActivity = useMemo(
    () => canvasActivities.find((a) => a.id === inspectedActivityId) || null,
    [canvasActivities, inspectedActivityId]
  );

  // Compute live progress preview for the badge & bar
  const liveProgress = useMemo(() => {
    if ((subject.progress ?? 0) >= 100 && baseConfirmed && samples.highSample && samples.mediumSample && samples.lowSample && instrument.trim() && maxScore.trim() && justification.trim()) {
      return 100;
    }
    let score = 0;
    if (baseConfirmed) score += 15;
    if (coursePolicy) score += 15;
    if (instrument.trim() && maxScore.trim() && justification.trim()) {
      score += 25;
    } else if (instrument.trim() || maxScore.trim() || justification.trim()) {
      score += 10;
    }
    if (samples.highSample) score += 15;
    if (samples.mediumSample) score += 15;
    if (samples.lowSample) score += 15;
    return Math.min(100, score);
  }, [subject.progress, baseConfirmed, coursePolicy, instrument, maxScore, justification, samples]);

  const flowBadge = useMemo(() => {
    if ((subject.progress ?? 0) >= 100 && liveProgress === 100) {
      return {
        text: 'Estado: Entregado a DAR (100%)',
        className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      };
    }
    if (liveProgress >= 50) {
      return {
        text: `Estado: En Progreso (${liveProgress}%)`,
        className: 'bg-blue-100 text-blue-800 border-blue-200',
      };
    }
    return {
      text: `Estado: En Edición (${liveProgress}%)`,
      className: 'bg-amber-100 text-amber-800 border-amber-200',
    };
  }, [subject.progress, liveProgress]);

  const handleConfirmBase = () => {
    setBaseConfirmed(true);
    setFeedback({
      tone: 'success',
      message: 'Datos académicos base confirmados. Puedes continuar cargando evidencias y muestras.',
    });
  };

  const handleSendAdjustment = (e) => {
    e.preventDefault();
    if (!adjustNote.trim()) return;
    requestBaseDataAdjustment(subject.id, adjustNote);
    setAdjustNote('');
    setShowAdjustForm(false);
    setFeedback({
      tone: 'info',
      message: 'Solicitud de corrección enviada y registrada en el historial de auditoría para el administrador DAR.',
    });
  };

  const handlePolicyFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setFeedback({ tone: 'error', message: 'Archivo denegado. La política del curso debe estar en formato PDF.' });
      e.target.value = '';
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setFeedback({ tone: 'error', message: 'El documento supera el límite institucional de 15 MB.' });
      e.target.value = '';
      return;
    }
    setCoursePolicy(file.name);
    setFeedback({ tone: 'success', message: `Política del curso asociada: ${file.name}` });
  };

  const handleSampleFileChange = (key, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setFeedback({ tone: 'error', message: 'Archivo denegado. Solo se permiten muestras en formato PDF.' });
      e.target.value = '';
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setFeedback({ tone: 'error', message: 'El tamaño del archivo supera el límite permitido de 15 MB.' });
      e.target.value = '';
      return;
    }
    setSamples((prev) => ({ ...prev, [key]: file.name }));
    setLinkInputs((prev) => ({ ...prev, [key]: '' }));
    setFeedback({ tone: 'success', message: `Muestra PDF cargada correctamente: ${file.name}` });
  };

  const handleCanvasLinkChange = (key, value) => {
    setLinkInputs((prev) => ({ ...prev, [key]: value }));
    const trimmed = value.trim();
    if (trimmed) {
      setSamples((prev) => ({ ...prev, [key]: trimmed }));
    } else if (isUrlString(samples[key])) {
      setSamples((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const clearSample = (key) => {
    setSamples((prev) => ({ ...prev, [key]: '' }));
    setLinkInputs((prev) => ({ ...prev, [key]: '' }));
    if (sampleInputRefs.current[key]) {
      sampleInputRefs.current[key].value = '';
    }
  };

  const handleAssociateActivity = (act) => {
    setLinkedActivity(act);
    setFeedback({
      tone: 'success',
      message: `Actividad vinculada con éxito al ${selectedRA?.code || 'RA'}: "${act.name}".`,
    });
  };

  const buildPayload = (submitFinal = false) => ({
    baseConfirmed,
    selectedRACode: selectedRA?.code || '',
    linkedActivity,
    evaluationContext: {
      instrument,
      maxScore,
      justification,
      notes,
    },
    evidences: {
      coursePolicy: coursePolicy || null,
      highSample: samples.highSample || null,
      mediumSample: samples.mediumSample || null,
      lowSample: samples.lowSample || null,
    },
    submitFinal,
  });

  const handleSaveDraft = () => {
    const res = saveSubjectPortfolio(subject.id, buildPayload(false));
    setFeedback({
      tone: 'info',
      message: `Progreso guardado (${res.progress}% — ${res.portfolioStatus}). El administrador ya puede visualizar este avance en el módulo DAR.`,
    });
  };

  const handleSubmitFinal = () => {
    if (!baseConfirmed) {
      setFeedback({ tone: 'error', message: 'Debe confirmar los datos académicos base en la Sección 1 antes de enviar.' });
      setPreviewOpen(false);
      return;
    }
    if (!instrument.trim() || !maxScore.trim() || !justification.trim()) {
      setFeedback({
        tone: 'error',
        message: 'Complete los campos obligatorios de la Sección 4 (Instrumento, Puntaje Máximo y Estrategia Pedagógica).',
      });
      setPreviewOpen(false);
      return;
    }
    if (!samples.highSample || !samples.mediumSample || !samples.lowSample) {
      setFeedback({
        tone: 'error',
        message: 'Bloqueo DAR: debe cargar las 3 muestras de rendimiento (Alto, Medio y Bajo) mediante PDF o enlace de Canvas.',
      });
      setPreviewOpen(false);
      return;
    }

    saveSubjectPortfolio(subject.id, buildPayload(true));
    setPreviewOpen(false);
    setFeedback({
      tone: 'success',
      message: `Portafolio enviado con éxito. ${subject.code} alcanzó 100% de cumplimiento y quedó registrado en el panel DAR.`,
    });
  };

  const indexedFiles = [
    coursePolicy && { label: 'Política del Curso', value: coursePolicy },
    samples.highSample && { label: 'Muestra Rendimiento Alto', value: samples.highSample },
    samples.mediumSample && { label: 'Muestra Rendimiento Medio', value: samples.mediumSample },
    samples.lowSample && { label: 'Muestra Rendimiento Bajo', value: samples.lowSample },
  ].filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Status bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:px-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[10px] bg-blue-50 text-[#1D4ED8] font-bold px-2.5 py-0.5 rounded border border-blue-200 uppercase tracking-wider">
            Fase 02: Ejecución
          </span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${flowBadge.className}`}>
            {flowBadge.text}
          </span>
        </div>

        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                liveProgress >= 100
                  ? 'bg-emerald-500'
                  : liveProgress >= 50
                    ? 'bg-[#1D4ED8]'
                    : 'bg-amber-500'
              }`}
              style={{ width: `${liveProgress}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-[#0B2545]">{liveProgress}%</span>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-medium flex items-start justify-between gap-3 ${
            feedback.tone === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.tone === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-blue-50 border-blue-200 text-[#0B2545]'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-bold opacity-60 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* SECCIÓN 1: VALIDACIÓN DE DATOS PRECARGADOS (HU-DOC-001) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="font-bold text-sm text-[#0B2545] uppercase tracking-wider">
            1. Validación de Información Académica Base
          </h3>
          {subject.ras.length > 1 && (
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="teacher-ra-select" className="font-semibold text-slate-500">
                RA a documentar:
              </label>
              <select
                id="teacher-ra-select"
                value={selectedRACode}
                onChange={(e) => setSelectedRACode(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                {subject.ras.map((ra) => (
                  <option key={ra.code} value={ra.code}>
                    {ra.code} (Nivel {ra.level})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
              Docente Vinculado
            </span>
            <strong className="text-slate-800">{subject.teacherName}</strong>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
              Curso Asignado
            </span>
            <strong className="text-slate-800">
              {subject.name} ({subject.code})
            </strong>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
              Paralelo / Malla
            </span>
            <strong className="text-slate-800">
              {subject.parallel || 'Par. 1'} / {subject.curriculumLevel || 'Nivel 300-I'}
            </strong>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
              Resultado a Medir (RA)
            </span>
            <strong className="text-[#1D4ED8]">
              {selectedRA ? `${selectedRA.code} · Nivel ${selectedRA.level}` : '--'}
            </strong>
          </div>
        </div>

        <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-100 space-y-1">
          <h4 className="text-[11px] font-bold uppercase text-[#0B2545] tracking-wider">
            Definición Estructural del RA Seleccionado
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed font-medium italic">
            &ldquo;{selectedRA?.description || 'Sin descripción registrada.'}&rdquo;
          </p>
        </div>

        {showAdjustForm && (
          <form
            onSubmit={handleSendAdjustment}
            className="p-4 rounded-xl bg-red-50/70 border border-red-200 space-y-2.5"
          >
            <label htmlFor="adjust-note-input" className="block text-xs font-bold text-red-800">
              Detalla la corrección solicitada para el administrador DAR:
            </label>
            <textarea
              id="adjust-note-input"
              rows={2}
              required
              value={adjustNote}
              onChange={(e) => setAdjustNote(e.target.value)}
              placeholder="Ej. El paralelo asignado corresponde al Par. 2 o falta incluir el RA-4..."
              className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-red-400"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdjustForm(false)}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-600 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Enviar solicitud
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-wrap justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setShowAdjustForm((prev) => !prev)}
            className="text-xs text-red-600 hover:text-red-700 font-semibold px-3.5 py-2 rounded-xl border border-red-200 bg-red-50/50 transition cursor-pointer"
          >
            Solicitar Corrección de Datos
          </button>
          <button
            type="button"
            onClick={handleConfirmBase}
            className={`text-xs font-semibold px-4 py-2 rounded-xl transition shadow-2xs cursor-pointer ${
              baseConfirmed
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0B2545] hover:bg-[#133863] text-white'
            }`}
          >
            {baseConfirmed ? 'Datos Confirmados' : 'Confirmar Datos Correctos'}
          </button>
        </div>
      </div>

      {/* SECCIÓN 2: POLÍTICA DEL CURSO (HU-DOC-004) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="font-bold text-sm text-[#0B2545] uppercase tracking-wider border-b border-slate-100 pb-2">
          2. Política del Curso Obligatoria
        </h3>
        <p className="text-xs text-slate-500">
          Adjunta las normativas, políticas de calificación y lineamientos institucionales aplicados en el término.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={policyInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={handlePolicyFileChange}
          />
          <button
            type="button"
            onClick={() => policyInputRef.current?.click()}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
          >
            Adjuntar Documento de Política (.pdf)
          </button>

          {coursePolicy ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
              <span className="text-emerald-700 font-bold font-mono">Asociado: {coursePolicy}</span>
              <button
                type="button"
                onClick={() => {
                  setCoursePolicy('');
                  if (policyInputRef.current) policyInputRef.current.value = '';
                }}
                className="text-emerald-700/70 hover:text-red-600 font-bold cursor-pointer"
                title="Quitar archivo"
              >
                ✕
              </button>
            </div>
          ) : (
            <span className="text-xs text-slate-400 italic">Ninguna política registrada actualmente.</span>
          )}
        </div>
      </div>

      {/* SECCIÓN 3: REPOSITORIO DE TAREAS CANVAS LMS (DM-EJE-02 / DM-EJE-03) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <div>
            <h3 className="font-bold text-sm text-[#0B2545] uppercase tracking-wider">
              3. Repositorio de Tareas Sincronizadas (Canvas LMS)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Selecciona la actividad idónea de tu curso Canvas ({subject.canvasCourseId}) para asociarla con el RA.
            </p>
          </div>
          {linkedActivity && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
              Vinculada: {linkedActivity.name}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
            <div className="px-3.5 py-2.5 bg-slate-100 font-bold text-xs text-slate-600 border-b border-slate-200">
              Bandeja de Actividades desde Canvas Aula Virtual
            </div>
            <div className="divide-y divide-slate-200 text-xs max-h-60 overflow-y-auto">
              {canvasActivities.length === 0 ? (
                <p className="p-4 text-slate-400 italic text-center">
                  No hay actividades sincronizadas en este curso.
                </p>
              ) : (
                canvasActivities.map((act) => {
                  const isActive = inspectedActivityId === act.id;
                  const isLinked = linkedActivity?.id === act.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setInspectedActivityId(act.id)}
                      className={`w-full text-left p-3.5 flex justify-between items-start gap-2 transition cursor-pointer ${
                        isActive ? 'bg-blue-50/80' : 'hover:bg-slate-100/70'
                      }`}
                    >
                      <div>
                        <strong className="text-slate-900 block">{act.name}</strong>
                        <span className="text-slate-500 block text-[11px] mt-0.5">
                          {act.type} · RA sugerido: {act.alignedRA} · Calificaciones: {act.gradedStudents}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            act.completeness === 'Completa'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {act.completeness}
                        </span>
                        {isLinked && (
                          <span className="text-[10px] font-bold text-[#1D4ED8]">Asociada</span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col justify-between space-y-3">
            {inspectedActivity ? (
              <>
                <div className="space-y-2 text-xs">
                  <h4 className="font-bold text-slate-900">{inspectedActivity.name}</h4>
                  <p className="text-slate-600 leading-relaxed">
                    <span className="font-bold text-slate-400">ENUNCIADO:</span>{' '}
                    {inspectedActivity.statement}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-bold text-slate-400">RÚBRICA:</span>{' '}
                    {inspectedActivity.rubric}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-bold text-slate-400">CALIFICACIONES:</span>{' '}
                    {inspectedActivity.gradedStudents} estudiantes evaluados
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-[11px] italic ${
                      inspectedActivity.completeness === 'Completa'
                        ? 'text-emerald-700 font-medium'
                        : 'text-amber-600 font-medium'
                    }`}
                  >
                    {inspectedActivity.completeness === 'Completa'
                      ? 'Cumple regla de integridad'
                      : 'Advertencia: Falta rúbrica en Canvas'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAssociateActivity(inspectedActivity)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Asociar Actividad al RA
                  </button>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-400 italic text-center my-auto py-8">
                Selecciona una tarea del listado izquierdo para auditar sus metadatos e indexarla al RA.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SECCIÓN 4: JUSTIFICACIÓN TÉCNICA Y CONTEXTO (DM-EJE-04) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-[#0B2545] uppercase tracking-wider border-b border-slate-100 pb-2">
          4. Justificación Técnica y Contexto de la Evaluación
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label htmlFor="portfolio-instrument" className="block font-bold text-slate-600">
              Instrumento de Medición Utilizado <span className="text-red-500">*</span>
            </label>
            <input
              id="portfolio-instrument"
              type="text"
              value={instrument}
              onChange={(e) => setInstrument(e.target.value)}
              placeholder="Ej: Proyecto Técnico Segundo Parcial, Rúbrica de Sustentación"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="portfolio-score" className="block font-bold text-slate-600">
              Puntaje Máximo de la Actividad <span className="text-red-500">*</span>
            </label>
            <input
              id="portfolio-score"
              type="text"
              value={maxScore}
              onChange={(e) => setMaxScore(e.target.value)}
              placeholder="Ej: 20.00 / 100 puntos"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label htmlFor="portfolio-justification" className="block font-bold text-slate-600">
              Estrategia Pedagógica Aplicada y Contribución al RA{' '}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              id="portfolio-justification"
              rows={3}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Explica cómo la actividad evaluada aportó al cumplimiento del Resultado de Aprendizaje..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label htmlFor="portfolio-notes" className="block font-bold text-slate-400">
              Notas Manuales o Registro Complementario de Soporte (Opcional)
            </label>
            <input
              id="portfolio-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Información contextual extra para el auditor DAR..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>
        </div>
      </div>

      {/* SECCIÓN 5: CARGA DE MUESTRAS CALIFICADAS (DM-EJE-05) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="border-b border-slate-100 pb-2">
          <h3 className="font-bold text-sm text-[#0B2545] uppercase tracking-wider">
            5. Carga de Muestras de Rendimiento Calificadas y Retroalimentación
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjunta un PDF calificado (máx. 15 MB) o pega el enlace directo de Canvas por cada nivel de rendimiento.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_CARDS.map((card) => {
            const currentVal = samples[card.key];
            const isLoaded = Boolean(currentVal);
            const isLink = isUrlString(currentVal);

            return (
              <div
                key={card.key}
                className={`border-2 border-dashed p-4 rounded-2xl text-center flex flex-col justify-between space-y-3 min-h-[13rem] transition-colors ${
                  isLoaded ? card.activeBorder : 'border-slate-300 bg-slate-50'
                }`}
              >
                <span
                  className={`text-[10px] uppercase font-bold rounded-md px-2.5 py-0.5 self-center ${card.pillClass}`}
                >
                  {card.label}
                </span>

                <div className="space-y-1 px-1">
                  {isLoaded ? (
                    <>
                      <p className="text-xs font-mono font-semibold text-slate-800 truncate" title={currentVal}>
                        {isLink ? 'Vinculado vía Canvas' : currentVal}
                      </p>
                      {isLink && (
                        <p className="text-[11px] text-[#1D4ED8] truncate" title={currentVal}>
                          {currentVal}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => clearSample(card.key)}
                        className="text-[11px] text-red-600 hover:underline font-semibold cursor-pointer"
                      >
                        Quitar muestra
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Muestra + Retroalimentación faltante
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    ref={(el) => {
                      sampleInputRefs.current[card.key] = el;
                    }}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(e) => handleSampleFileChange(card.key, e)}
                  />
                  <button
                    type="button"
                    onClick={() => sampleInputRefs.current[card.key]?.click()}
                    className={`w-full text-white text-xs py-2 rounded-xl font-semibold transition shadow-2xs cursor-pointer ${card.btnClass}`}
                  >
                    Adjuntar PDF Calificado
                  </button>

                  <div className="relative flex items-center justify-center">
                    <span className="bg-white/90 px-2 text-[10px] text-slate-400 relative z-10 rounded">
                      O pegar link Canvas
                    </span>
                    <div className="w-full border-t border-slate-200 absolute" />
                  </div>

                  <input
                    type="url"
                    value={linkInputs[card.key]}
                    onChange={(e) => handleCanvasLinkChange(card.key, e.target.value)}
                    placeholder="https://canvas.espol.edu.ec/..."
                    className={`w-full text-[11px] px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 ${card.ringClass}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Indexed Evidences Summary */}
        {indexedFiles.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs">
            <span className="font-bold text-slate-700 block mb-1.5">
              Índice de Archivos Indexados al Portafolio Técnico ({indexedFiles.length}):
            </span>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              {indexedFiles.map((item) => (
                <li key={item.label}>
                  <strong className="text-slate-800">{item.label}:</strong>{' '}
                  {isUrlString(item.value) ? (
                    <a
                      href={item.value}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#1D4ED8] hover:underline break-all"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="font-mono">{item.value}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* CONTROLES FINALES (DM-EJE-06 / DM-EJE-07) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <span className="text-slate-500 italic">
          Guarda tu avance de forma segura; el progreso se sincroniza en tiempo real con el panel DAR.
        </span>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold transition cursor-pointer"
          >
            Guardar Progreso
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold transition shadow-2xs cursor-pointer"
          >
            Previsualizar Portafolio
          </button>
          <button
            type="button"
            onClick={handleSubmitFinal}
            className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white font-bold transition shadow-xs cursor-pointer"
          >
            Finalizar y Enviar Portafolio
          </button>
        </div>
      </div>

      <PortfolioPreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onSubmitFinal={handleSubmitFinal}
        subject={subject}
        selectedRA={selectedRA}
        baseConfirmed={baseConfirmed}
        evaluationContext={{ instrument, maxScore, justification, notes }}
        evidences={{
          coursePolicy: coursePolicy || null,
          highSample: samples.highSample || null,
          mediumSample: samples.mediumSample || null,
          lowSample: samples.lowSample || null,
        }}
        linkedActivity={linkedActivity}
      />
    </div>
  );
}

export default function TeacherPortfolioView({
  mySubjects,
  selectedSubjectId,
  onSelectSubjectId,
}) {
  const activeSubject = useMemo(
    () => mySubjects.find((s) => s.id === selectedSubjectId) || mySubjects[0] || null,
    [mySubjects, selectedSubjectId]
  );

  if (!activeSubject) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
        <p className="text-base font-bold text-slate-800">No tienes materias asignadas aún</p>
        <p className="text-xs text-slate-500">
          Cuando Planificación Académica te asigne una materia y sus RA, podrás gestionar aquí tu portafolio.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Course switcher bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:px-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Seleccionar Curso para Gestión de Portafolio
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Elige una de tus asignaturas asignadas para completar evidencias y enviar a DAR.
          </p>
        </div>

        <select
          aria-label="Seleccionar asignatura del portafolio"
          value={activeSubject.id}
          onChange={(e) => onSelectSubjectId(e.target.value)}
          className="sm:min-w-[320px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0B2545] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
        >
          {mySubjects.map((subj) => (
            <option key={subj.id} value={subj.id}>
              {subj.code} — {subj.name} ({subj.progress ?? 0}%)
            </option>
          ))}
        </select>
      </div>

      <PortfolioSubjectEditor key={activeSubject.id} subject={activeSubject} />
    </div>
  );
}
