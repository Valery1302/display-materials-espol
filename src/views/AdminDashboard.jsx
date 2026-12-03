import { useEffect, useMemo, useState } from 'react';
import { SUBJECTS_DATA } from '../data/mockData';
import RAMatrixModal from '../components/RAMatrixModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import FallbackBanner from '../components/FallbackBanner';

export default function AdminDashboard({ user }) {
  const [selectedFaculty, setSelectedFaculty] = useState('ALL');
  const [selectedDegree, setSelectedDegree] = useState('ALL');
  const [selectedTeacher, setSelectedTeacher] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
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

  const handleToggleOutage = () => {
    setSimulateOutage((prev) => !prev);
  };

  const faculties = useMemo(
    () => ['ALL', ...new Set(SUBJECTS_DATA.map((item) => item.faculty))],
    []
  );

  const degrees = useMemo(() => {
    const base =
      selectedFaculty === 'ALL'
        ? SUBJECTS_DATA
        : SUBJECTS_DATA.filter((item) => item.faculty === selectedFaculty);
    return ['ALL', ...new Set(base.map((item) => item.degree))];
  }, [selectedFaculty]);

  const teachers = useMemo(
    () => ['ALL', ...new Set(SUBJECTS_DATA.map((item) => item.teacherName))],
    []
  );

  const handleFacultyChange = (value) => {
    setSelectedFaculty(value);
    setSelectedDegree('ALL');
  };

  const filteredSubjects = useMemo(() => {
    return SUBJECTS_DATA.filter((item) => {
      const matchFaculty = selectedFaculty === 'ALL' || item.faculty === selectedFaculty;
      const matchDegree = selectedDegree === 'ALL' || item.degree === selectedDegree;
      const matchTeacher = selectedTeacher === 'ALL' || item.teacherName === selectedTeacher;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.degree.toLowerCase().includes(q) ||
        item.ras.some((ra) => ra.code.toLowerCase().includes(q));
      return matchFaculty && matchDegree && matchTeacher && matchQuery;
    });
  }, [selectedFaculty, selectedDegree, selectedTeacher, searchQuery]);

  const totalRAs = useMemo(
    () => filteredSubjects.reduce((acc, item) => acc + item.ras.length, 0),
    [filteredSubjects]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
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
              <p className="text-lg font-extrabold text-[#0B2545]">{filteredSubjects.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Asignaturas</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-[#1D4ED8]">{totalRAs}</p>
              <p className="text-[11px] font-medium text-slate-500">RA Mapeados</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-lg font-extrabold text-emerald-700">{teachers.length - 1}</p>
              <p className="text-[11px] font-medium text-slate-500">Docentes</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleOutage}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              simulateOutage
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {simulateOutage ? 'Simulación activa (TC-02)' : 'Simular fallo API'}
          </button>
        </div>
      </div>

      {simulateOutage && (
        <FallbackBanner
          message="Simulación de contingencia (HTTP 503 / timeout): se muestra el estado de respaldo sin exponer credenciales ni bloquear la navegación."
          onRetry={() => {
            setSimulateOutage(false);
            triggerReload();
          }}
          onDismiss={() => setSimulateOutage(false)}
        />
      )}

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
            {teachers.map((tch) => (
              <option key={tch} value={tch}>
                {tch === 'ALL' ? 'Todos los docentes' : tch}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : filteredSubjects.length === 0 ? (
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
                        onClick={() => setSelectedSubject(subject)}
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

      <RAMatrixModal subject={selectedSubject} onClose={() => setSelectedSubject(null)} />
    </div>
  );
}