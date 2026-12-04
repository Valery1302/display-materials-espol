import { useEffect, useMemo, useState } from 'react';
import { useAcademic } from '../context/AcademicContext';
import RAMatrixModal from '../components/RAMatrixModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import AssignSubjectView from '../components/AssignSubjectView';
import RAProgressView from '../components/RAProgressView';

const ADMIN_TABS = [
  {
    id: 'subjects',
    label: 'Asignaturas y Matrices RA',
    description: 'Auditoría global de materias y resultados de aprendizaje',
  },
  {
    id: 'assign',
    label: 'Asignar Materia y RA',
    description: 'Asignación a docentes con lista desplegable de profesores',
  },
  {
    id: 'progress',
    label: 'Avance de Resultados de Aprendizaje',
    description: 'Seguimiento DAR, cobertura de RA y estado de evidencias',
  },
];

export default function AdminDashboard({ user }) {
  const { subjects, teachers, resetAcademicData } = useAcademic();

  const [activeTab, setActiveTab] = useState('subjects');

  const [selectedFaculty, setSelectedFaculty] = useState('ALL');
  const [selectedDegree, setSelectedDegree] = useState('ALL');
  const [selectedTeacher, setSelectedTeacher] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) || null,
    [subjects, selectedSubjectId]
  );

  const faculties = useMemo(
    () => ['ALL', ...new Set(subjects.map((item) => item.faculty))],
    [subjects]
  );

  const degrees = useMemo(() => {
    const base =
      selectedFaculty === 'ALL'
        ? subjects
        : subjects.filter((item) => item.faculty === selectedFaculty);
    return ['ALL', ...new Set(base.map((item) => item.degree))];
  }, [selectedFaculty, subjects]);

  const teacherNames = useMemo(
    () => ['ALL', ...new Set(teachers.map((t) => t.name))],
    [teachers]
  );

  const handleFacultyChange = (value) => {
    setSelectedFaculty(value);
    setSelectedDegree('ALL');
  };

  const filteredSubjects = useMemo(() => {
    return subjects.filter((item) => {
      const matchFaculty = selectedFaculty === 'ALL' || item.faculty === selectedFaculty;
      const matchDegree = selectedDegree === 'ALL' || item.degree === selectedDegree;
      const matchTeacher = selectedTeacher === 'ALL' || item.teacherName === selectedTeacher;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.degree.toLowerCase().includes(q) ||
        item.teacherName.toLowerCase().includes(q) ||
        item.ras.some((ra) => ra.code.toLowerCase().includes(q));
      return matchFaculty && matchDegree && matchTeacher && matchQuery;
    });
  }, [subjects, selectedFaculty, selectedDegree, selectedTeacher, searchQuery]);

  const totalRAs = useMemo(
    () => subjects.reduce((acc, item) => acc + item.ras.length, 0),
    [subjects]
  );

  const avgRAProgress = useMemo(() => {
    if (subjects.length === 0) return 0;
    return Math.round(
      subjects.reduce((acc, item) => acc + (item.progress ?? 0), 0) / subjects.length
    );
  }, [subjects]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Admin Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            Panel de Planificación y Auditoría Académica
          </span>
          <h2 className="text-2xl font-bold text-[#0B2545] mt-1">
            Bienvenido, {user.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {user.department} · Vista global de carreras, asignaciones docentes y alineación de matrices RA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-[#0B2545]">{subjects.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Asignaturas</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-[#1D4ED8]">{totalRAs}</p>
              <p className="text-[11px] font-medium text-slate-500">RA Mapeados</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-emerald-700">{teachers.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Docentes</p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAcademicData}
            title="Restaurar asignaciones iniciales de demostración"
            className="px-3 py-2.5 rounded-xl text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 transition cursor-pointer"
          >
            Restaurar demo
          </button>
        </div>
      </div>

      {/* Admin Windows / Tabs Navigation */}
      <nav
        aria-label="Ventanas de administración"
        className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        {ADMIN_TABS.map((tab) => {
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
                {tab.id === 'subjects' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {subjects.length}
                  </span>
                )}
                {tab.id === 'progress' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold font-mono ${
                      isActive ? 'bg-emerald-500/30 text-emerald-100' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {avgRAProgress}%
                  </span>
                )}
                {tab.id === 'assign' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      isActive ? 'bg-[#1D4ED8] text-white' : 'bg-blue-100 text-[#1D4ED8]'
                    }`}
                  >
                    Nuevo
                  </span>
                )}
              </div>
              <p
                className={`text-xs mt-0.5 ${
                  isActive ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                {tab.description}
              </p>
            </button>
          );
        })}
      </nav>

      {/* Active Window Content */}
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : activeTab === 'assign' ? (
        <AssignSubjectView
          onInspectSubject={(subj) => setSelectedSubjectId(subj.id)}
        />
      ) : activeTab === 'progress' ? (
        <RAProgressView
          onInspectSubject={(subj) => setSelectedSubjectId(subj.id)}
        />
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <label htmlFor="admin-search" className="block text-xs font-semibold text-slate-600 mb-1">
                Buscar asignatura, código, carrera o RA
              </label>
              <input
                id="admin-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ej. SOFG1005, RA-2, Computación..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            <div>
              <label htmlFor="admin-faculty" className="block text-xs font-semibold text-slate-600 mb-1">
                Facultad
              </label>
              <select
                id="admin-faculty"
                value={selectedFaculty}
                onChange={(e) => handleFacultyChange(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                {faculties.map((fac) => (
                  <option key={fac} value={fac}>
                    {fac === 'ALL' ? 'Todas las facultades' : fac}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-degree" className="block text-xs font-semibold text-slate-600 mb-1">
                Carrera
              </label>
              <select
                id="admin-degree"
                value={selectedDegree}
                onChange={(e) => setSelectedDegree(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                {degrees.map((deg) => (
                  <option key={deg} value={deg}>
                    {deg === 'ALL' ? 'Todas las carreras' : deg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-teacher" className="block text-xs font-semibold text-slate-600 mb-1">
                Docente
              </label>
              <select
                id="admin-teacher"
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                {teacherNames.map((tch) => (
                  <option key={tch} value={tch}>
                    {tch === 'ALL' ? 'Todos los docentes' : tch}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredSubjects.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-base font-bold text-slate-800">No se encontraron asignaturas</p>
              <p className="text-xs text-slate-500">
                Ajusta los filtros de facultad, carrera, docente o búsqueda para visualizar resultados.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedFaculty('ALL');
                  setSelectedDegree('ALL');
                  setSelectedTeacher('ALL');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-[#0B2545] text-white text-xs font-semibold cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-700 text-xs uppercase border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Código</th>
                      <th className="px-5 py-3.5">Asignatura / Carrera</th>
                      <th className="px-5 py-3.5">Facultad</th>
                      <th className="px-5 py-3.5">Docente Asignado</th>
                      <th className="px-5 py-3.5">RA Vinculados</th>
                      <th className="px-5 py-3.5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredSubjects.map((subject) => (
                      <tr key={subject.id} className="hover:bg-slate-50/90 transition">
                        <td className="px-5 py-4 font-mono font-bold text-[#0B2545]">{subject.code}</td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">{subject.name}</p>
                          <p className="text-xs text-slate-500">{subject.degree}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                            {subject.faculty}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-700 font-medium">{subject.teacherName}</td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {subject.ras.map((ra) => (
                              <span
                                key={ra.code}
                                className="px-2 py-0.5 rounded bg-blue-50 text-[#1D4ED8] border border-blue-200 text-xs font-bold"
                              >
                                {ra.code}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedSubjectId(subject.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer"
                          >
                            Ver Matriz RA
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <RAMatrixModal subject={selectedSubject} onClose={() => setSelectedSubjectId(null)} />
    </div>
  );
}
