import { useEffect, useMemo, useState } from 'react';
import { SUBJECTS_DATA } from '../data/mockData';
import RAMatrixModal from '../components/RAMatrixModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import FallbackBanner from '../components/FallbackBanner';

export default function TeacherDashboard({ user }) {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [simulateOutage, setSimulateOutage] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const triggerReload = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 300);
  };

  const mySubjects = useMemo(() => {
    return SUBJECTS_DATA.filter((item) => item.teacherId === user.teacherId);
  }, [user.teacherId]);

  const totalActivities = useMemo(() => {
    return mySubjects.reduce(
      (sum, subj) =>
        sum + subj.canvasModules.reduce((modSum, mod) => modSum + mod.activities.length, 0),
      0
    );
  }, [mySubjects]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Portafolio Académico del Docente
          </span>
          <h2 className="text-2xl font-bold text-[#0B2545] mt-1">{user.name}</h2>
          <p className="text-sm text-slate-600 mt-1">
            Facultad: <strong>{user.faculty}</strong> · Visualización exclusiva de tus cursos asignados,
            matrices RA y actividades en Canvas LMS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-[#0B2545]">{mySubjects.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Mis Cursos</p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-[#1D4ED8]">{totalActivities}</p>
              <p className="text-[11px] font-medium text-slate-500">Actividades Canvas</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSimulateOutage((prev) => !prev)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              simulateOutage
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {simulateOutage ? 'Simulación activa (TC-02)' : 'Simular fallo Canvas'}
          </button>
        </div>
      </div>

      {simulateOutage && (
        <FallbackBanner
          message="Simulación de interrupción temporal en Canvas LMS: se conserva el acceso a tus cursos asignados y matrices RA sin exponer credenciales."
          onRetry={() => {
            setSimulateOutage(false);
            triggerReload();
          }}
          onDismiss={() => setSimulateOutage(false)}
        />
      )}

      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mySubjects.map((subject) => (
            <div
              key={subject.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-[#0B2545] text-white font-mono text-xs font-bold">
                    {subject.code}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{subject.semester}</span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">{subject.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {subject.degree} · ID Canvas: <span className="font-mono">{subject.canvasCourseId}</span>
                  </p>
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

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {subject.canvasModules.length} módulo(s) sincronizado(s)
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSubject(subject)}
                  className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer"
                >
                  Inspeccionar curso y actividades
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <RAMatrixModal subject={selectedSubject} onClose={() => setSelectedSubject(null)} />
    </div>
  );
}