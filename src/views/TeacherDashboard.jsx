import { useEffect, useMemo, useState } from 'react';
import { useAcademic } from '../context/AcademicContext';
import RAMatrixModal from '../components/RAMatrixModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import TeacherPortfolioView from '../components/TeacherPortfolioView';

const TEACHER_TABS = [
  {
    id: 'courses',
    label: 'Mis Cursos y Matrices RA',
    description: 'Resumen de asignaturas asignadas, avance y actividades en Canvas LMS',
  },
  {
    id: 'portfolio',
    label: 'Gestión de Portafolio y Evidencias',
    description: 'Fase 02: validación base, política del curso, muestras y envío a DAR',
  },
];

function getProgressBadge(progress = 0, label) {
  if (progress >= 100) {
    return {
      text: label || 'Completo',
      pillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      barClass: 'bg-emerald-500',
    };
  }
  if (progress >= 50) {
    return {
      text: label || 'En Desarrollo',
      pillClass: 'bg-amber-50 text-amber-700 border-amber-200',
      barClass: 'bg-amber-500',
    };
  }
  return {
    text: label || 'Alerta Crítica',
    pillClass: 'bg-red-50 text-red-700 border-red-200',
    barClass: 'bg-red-500',
  };
}

export default function TeacherDashboard({ user }) {
  const { subjects } = useAcademic();
  const [activeTab, setActiveTab] = useState('courses');
  const [portfolioSubjectId, setPortfolioSubjectId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const mySubjects = useMemo(() => {
    return subjects.filter((item) => item.teacherId === user.teacherId);
  }, [subjects, user.teacherId]);

  const selectedSubject = useMemo(
    () => mySubjects.find((s) => s.id === selectedSubjectId) || null,
    [mySubjects, selectedSubjectId]
  );

  const totalActivities = useMemo(() => {
    return mySubjects.reduce(
      (sum, subj) =>
        sum + subj.canvasModules.reduce((modSum, mod) => modSum + mod.activities.length, 0),
      0
    );
  }, [mySubjects]);

  const avgProgress = useMemo(() => {
    if (mySubjects.length === 0) return 0;
    return Math.round(
      mySubjects.reduce((sum, subj) => sum + (subj.progress ?? 0), 0) / mySubjects.length
    );
  }, [mySubjects]);

  const pendingPortfoliosCount = useMemo(
    () => mySubjects.filter((subj) => (subj.progress ?? 0) < 100).length,
    [mySubjects]
  );

  const handleOpenPortfolio = (subjectId) => {
    setPortfolioSubjectId(subjectId);
    setActiveTab('portfolio');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Entorno del Docente · Portafolio Académico y Evidencias
          </span>
          <h2 className="text-2xl font-bold text-[#0B2545] mt-1">{user.name}</h2>
          <p className="text-sm text-slate-600 mt-1">
            Facultad: <strong>{user.faculty}</strong> · Consulta tus cursos asignados, matrices RA y
            consolida las evidencias del Display Material.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-[#0B2545]">{mySubjects.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Mis Cursos</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-[#1D4ED8]">{totalActivities}</p>
              <p className="text-[11px] font-medium text-slate-500">Actividades</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-emerald-700">{avgProgress}%</p>
              <p className="text-[11px] font-medium text-slate-500">Avance RA</p>
            </div>
          </div>
        </div>
      </div>

      {/* Teacher Windows / Tabs Navigation */}
      <nav
        aria-label="Ventanas del docente"
        className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-2"
      >
        {TEACHER_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 rounded-xl text-left transition cursor-pointer border ${
                isActive
                  ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-xs'
                  : 'bg-slate-50/70 hover:bg-slate-100 text-slate-700 border-transparent'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">{tab.label}</span>
                {tab.id === 'courses' ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {mySubjects.length}
                  </span>
                ) : (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      pendingPortfoliosCount > 0
                        ? isActive
                          ? 'bg-amber-400/30 text-amber-100'
                          : 'bg-amber-100 text-amber-800'
                        : isActive
                          ? 'bg-emerald-500/30 text-emerald-100'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {pendingPortfoliosCount > 0
                      ? `${pendingPortfoliosCount} pendiente${pendingPortfoliosCount === 1 ? '' : 's'}`
                      : 'Al día'}
                  </span>
                )}
              </div>
              <p className={`text-xs mt-0.5 ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                {tab.description}
              </p>
            </button>
          );
        })}
      </nav>

      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : activeTab === 'portfolio' ? (
        <TeacherPortfolioView
          mySubjects={mySubjects}
          selectedSubjectId={portfolioSubjectId}
          onSelectSubjectId={setPortfolioSubjectId}
        />
      ) : mySubjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-base font-bold text-slate-800">Sin cursos asignados actualmente</p>
          <p className="text-xs text-slate-500">
            Tus materias aparecerán aquí una vez que Planificación Académica realice la asignación.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mySubjects.map((subject) => {
            const progress = subject.progress ?? 0;
            const badge = getProgressBadge(progress, subject.portfolioStatus);

            return (
              <div
                key={subject.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-[#0B2545] text-white font-mono text-xs font-bold">
                        {subject.code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-bold ${badge.pillClass}`}
                      >
                        {badge.text}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-500">{subject.semester}</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{subject.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {subject.degree} · {subject.parallel || 'Par. 1'} · ID Canvas:{' '}
                      <span className="font-mono">{subject.canvasCourseId}</span>
                    </p>
                  </div>

                  {/* Portfolio progress bar */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600">
                        Avance del Portafolio Display Material
                      </span>
                      <span className="font-mono font-bold text-[#0B2545]">{progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${badge.barClass}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Resultados de Aprendizaje Asociados
                    </p>
                    <div className="space-y-2">
                      {subject.ras.map((ra) => (
                        <div
                          key={ra.code}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                        >
                          <span className="font-bold text-[#1D4ED8] mr-2">{ra.code}:</span>
                          <span className="text-slate-700">{ra.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    {subject.canvasModules.length} módulo(s) sincronizado(s)
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSubjectId(subject.id)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition cursor-pointer"
                    >
                      Ver Matriz RA
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenPortfolio(subject.id)}
                      className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      {progress >= 100 ? 'Revisar Portafolio' : 'Gestionar Portafolio'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RAMatrixModal subject={selectedSubject} onClose={() => setSelectedSubjectId(null)} />
    </div>
  );
}
