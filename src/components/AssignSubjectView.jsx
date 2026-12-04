import { useMemo, useState } from 'react';
import { useAcademic } from '../context/AcademicContext';
import { SUBJECT_TEMPLATES } from '../data/mockData';

export default function AssignSubjectView({
  initialTeacherId = '',
  onInspectSubject,
}) {
  const {
    subjects,
    teachers,
    raCatalog,
    assignExistingSubject,
    createAndAssignSubject,
    removeRAFromSubject,
  } = useAcademic();

  const [selectedTeacherId, setSelectedTeacherId] = useState(
    initialTeacherId || teachers[0]?.teacherId || ''
  );
  const [subjectMode, setSubjectMode] = useState('existing'); // 'existing' | 'new'
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || '');

  // New subject fields
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newFaculty, setNewFaculty] = useState('FIEC');
  const [newDegree, setNewDegree] = useState('Ingeniería en Computación');
  const [newSemester, setNewSemester] = useState('2026 - II Término');
  const [newCredits, setNewCredits] = useState(3);

  // RA fields
  const [raMode, setRaMode] = useState('catalog'); // 'catalog' | 'custom'
  const [selectedCatalogRA, setSelectedCatalogRA] = useState(raCatalog[0]?.code || 'RA-1');
  const [raCode, setRaCode] = useState(raCatalog[0]?.code || 'RA-1');
  const [raLevel, setRaLevel] = useState(raCatalog[0]?.level || 'Alto');
  const [raDescription, setRaDescription] = useState(raCatalog[0]?.description || '');

  // Teacher list panel state
  const [teacherSearch, setTeacherSearch] = useState('');
  const [teacherFacultyFilter, setTeacherFacultyFilter] = useState('ALL');
  const [expandedTeacherIds, setExpandedTeacherIds] = useState(() => {
    const initial = initialTeacherId || teachers[0]?.teacherId;
    return initial ? [initial] : [];
  });

  // Feedback banner
  const [feedback, setFeedback] = useState(null);

  const selectedTeacher = useMemo(
    () => teachers.find((t) => t.teacherId === selectedTeacherId) || null,
    [teachers, selectedTeacherId]
  );

  const effectiveSubjectId = useMemo(
    () =>
      subjects.some((s) => s.id === selectedSubjectId)
        ? selectedSubjectId
        : subjects[0]?.id || '',
    [subjects, selectedSubjectId]
  );

  const selectedExistingSubject = useMemo(
    () => subjects.find((s) => s.id === effectiveSubjectId) || null,
    [subjects, effectiveSubjectId]
  );

  const teacherFaculties = useMemo(
    () => ['ALL', ...new Set(teachers.map((t) => t.faculty))],
    [teachers]
  );

  const subjectsByTeacher = useMemo(() => {
    const map = {};
    teachers.forEach((t) => {
      map[t.teacherId] = [];
    });
    subjects.forEach((subj) => {
      if (!map[subj.teacherId]) {
        map[subj.teacherId] = [];
      }
      map[subj.teacherId].push(subj);
    });
    return map;
  }, [subjects, teachers]);

  const filteredTeachers = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase();
    return teachers.filter((t) => {
      const matchFac = teacherFacultyFilter === 'ALL' || t.faculty === teacherFacultyFilter;
      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.teacherId.toLowerCase().includes(q) ||
        t.specialty.toLowerCase().includes(q);
      return matchFac && matchQuery;
    });
  }, [teachers, teacherSearch, teacherFacultyFilter]);

  const handleSelectTeacherFromList = (teacherId) => {
    setSelectedTeacherId(teacherId);
    setExpandedTeacherIds((prev) =>
      prev.includes(teacherId) ? prev : [...prev, teacherId]
    );
    setFeedback(null);
  };

  const toggleExpandTeacher = (teacherId) => {
    setExpandedTeacherIds((prev) =>
      prev.includes(teacherId)
        ? prev.filter((id) => id !== teacherId)
        : [...prev, teacherId]
    );
  };

  const handleExpandAll = () => {
    if (expandedTeacherIds.length === filteredTeachers.length) {
      setExpandedTeacherIds([]);
    } else {
      setExpandedTeacherIds(filteredTeachers.map((t) => t.teacherId));
    }
  };

  const handleCatalogRAChange = (code) => {
    setSelectedCatalogRA(code);
    const found = raCatalog.find((ra) => ra.code === code);
    if (found) {
      setRaCode(found.code);
      setRaLevel(found.level);
      setRaDescription(found.description);
    }
  };

  const handleRaModeChange = (mode) => {
    setRaMode(mode);
    if (mode === 'catalog') {
      handleCatalogRAChange(selectedCatalogRA || raCatalog[0]?.code || 'RA-1');
    } else {
      setRaCode('RA-7');
      setRaLevel('Alto');
      setRaDescription('');
    }
  };

  const applyTemplate = (tpl) => {
    setNewCode(tpl.code);
    setNewName(tpl.name);
    setNewFaculty(tpl.faculty);
    setNewDegree(tpl.degree);
    setNewCredits(tpl.credits);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!raCode.trim() || !raDescription.trim()) {
      setFeedback({
        type: 'error',
        message: 'Completa el código y la descripción del Resultado de Aprendizaje (RA).',
      });
      return;
    }

    const raEntry = {
      code: raCode.trim().toUpperCase(),
      level: raLevel,
      description: raDescription.trim(),
    };

    let result;
    if (subjectMode === 'existing') {
      result = assignExistingSubject({
        subjectId: effectiveSubjectId,
        teacherId: selectedTeacherId,
        raEntry,
      });
    } else {
      result = createAndAssignSubject({
        code: newCode,
        name: newName,
        faculty: newFaculty,
        degree: newDegree,
        semester: newSemester,
        credits: newCredits,
        teacherId: selectedTeacherId,
        raEntry,
      });

      if (result.ok) {
        setNewCode('');
        setNewName('');
      }
    }

    if (result.ok) {
      setFeedback({ type: 'success', message: result.message });
      setExpandedTeacherIds((prev) =>
        prev.includes(selectedTeacherId) ? prev : [...prev, selectedTeacherId]
      );
    } else {
      setFeedback({ type: 'error', message: result.message });
    }
  };

  const availableTemplates = useMemo(() => {
    const existingCodes = new Set(subjects.map((s) => s.code.toUpperCase()));
    return SUBJECT_TEMPLATES.filter((tpl) => !existingCodes.has(tpl.code.toUpperCase()));
  }, [subjects]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left column: Assignment form */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#0B2545] text-white px-6 py-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
            Gestión de Carga Académica
          </span>
          <h3 className="text-lg font-bold mt-0.5">
            Asignar Materia y Resultado de Aprendizaje
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            Vincula un profesor con una asignatura y define su Resultado de Aprendizaje (RA).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-start justify-between gap-2 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              <span>{feedback.message}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-current opacity-60 hover:opacity-100 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Step 1: Select Teacher */}
          <div className="space-y-1.5">
            <label
              htmlFor="assign-teacher-select"
              className="block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              1. Profesor
            </label>
            <select
              id="assign-teacher-select"
              value={selectedTeacherId}
              onChange={(e) => handleSelectTeacherFromList(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              {teachers.map((teacher) => {
                const count = (subjectsByTeacher[teacher.teacherId] || []).length;
                return (
                  <option key={teacher.teacherId} value={teacher.teacherId}>
                    {teacher.name} · {teacher.faculty} ({count} {count === 1 ? 'materia' : 'materias'})
                  </option>
                );
              })}
            </select>
            {selectedTeacher && (
              <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-slate-600 flex items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#0B2545]">{selectedTeacher.email}</span>
                  <p className="text-[11px] text-slate-500">{selectedTeacher.specialty}</p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-white border border-blue-200 text-[#1D4ED8] font-mono text-[11px] font-bold shrink-0">
                  {selectedTeacher.teacherId}
                </span>
              </div>
            )}
          </div>

          {/* Step 2: Select or Create Subject */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                2. Materia / Asignatura
              </span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setSubjectMode('existing')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    subjectMode === 'existing'
                      ? 'bg-white text-[#0B2545] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Existente
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectMode('new')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    subjectMode === 'new'
                      ? 'bg-white text-[#0B2545] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Nueva materia
                </button>
              </div>
            </div>

            {subjectMode === 'existing' ? (
              <div className="space-y-2">
                <select
                  id="assign-subject-select"
                  value={effectiveSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  {subjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {subj.code} — {subj.name} ({subj.faculty})
                    </option>
                  ))}
                </select>
                {selectedExistingSubject && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Docente actual:</span>
                      <strong className="text-slate-800">{selectedExistingSubject.teacherName}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-slate-600">
                      <span>RA actuales:</span>
                      <div className="flex flex-wrap gap-1 justify-end">
                        {selectedExistingSubject.ras.map((ra) => (
                          <span
                            key={ra.code}
                            className="px-1.5 py-0.5 rounded bg-blue-50 text-[#1D4ED8] border border-blue-200 font-bold text-[11px]"
                          >
                            {ra.code}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {availableTemplates.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 mb-1.5">
                      Sugerencias rápidas del catálogo ESPOL:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {availableTemplates.map((tpl) => (
                        <button
                          key={tpl.code}
                          type="button"
                          onClick={() => applyTemplate(tpl)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-[#1D4ED8] border border-slate-200 text-[11px] font-semibold text-slate-700 transition cursor-pointer"
                        >
                          + {tpl.code} · {tpl.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="new-subj-code" className="block text-xs font-semibold text-slate-600 mb-1">
                      Código
                    </label>
                    <input
                      id="new-subj-code"
                      type="text"
                      required={subjectMode === 'new'}
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      placeholder="Ej. TELG1012"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-subj-faculty" className="block text-xs font-semibold text-slate-600 mb-1">
                      Facultad
                    </label>
                    <select
                      id="new-subj-faculty"
                      value={newFaculty}
                      onChange={(e) => setNewFaculty(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    >
                      <option value="FIEC">FIEC</option>
                      <option value="FCSH">FCSH</option>
                      <option value="FIMCP">FIMCP</option>
                      <option value="FCNM">FCNM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="new-subj-name" className="block text-xs font-semibold text-slate-600 mb-1">
                    Nombre de la materia
                  </label>
                  <input
                    id="new-subj-name"
                    type="text"
                    required={subjectMode === 'new'}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Seguridad en Redes"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="new-subj-degree" className="block text-xs font-semibold text-slate-600 mb-1">
                      Carrera
                    </label>
                    <input
                      id="new-subj-degree"
                      type="text"
                      value={newDegree}
                      onChange={(e) => setNewDegree(e.target.value)}
                      placeholder="Ej. Ingeniería en Computación"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-subj-credits" className="block text-xs font-semibold text-slate-600 mb-1">
                      Créditos
                    </label>
                    <input
                      id="new-subj-credits"
                      type="number"
                      min={1}
                      max={6}
                      value={newCredits}
                      onChange={(e) => setNewCredits(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="new-subj-semester" className="block text-xs font-semibold text-slate-600 mb-1">
                    Término académico
                  </label>
                  <input
                    id="new-subj-semester"
                    type="text"
                    value={newSemester}
                    onChange={(e) => setNewSemester(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Learning Outcome (RA) */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                3. Resultado de Aprendizaje (RA)
              </span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                <button
                  type="button"
                  onClick={() => handleRaModeChange('catalog')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    raMode === 'catalog'
                      ? 'bg-white text-[#0B2545] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Catálogo RA
                </button>
                <button
                  type="button"
                  onClick={() => handleRaModeChange('custom')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    raMode === 'custom'
                      ? 'bg-white text-[#0B2545] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Personalizado
                </button>
              </div>
            </div>

            {raMode === 'catalog' && (
              <div>
                <label htmlFor="ra-catalog-select" className="block text-xs font-semibold text-slate-600 mb-1">
                  Seleccionar RA institucional
                </label>
                <select
                  id="ra-catalog-select"
                  value={selectedCatalogRA}
                  onChange={(e) => handleCatalogRAChange(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  {raCatalog.map((ra) => (
                    <option key={ra.code} value={ra.code}>
                      {ra.code} ({ra.level}) — {ra.description.slice(0, 58)}...
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ra-code-input" className="block text-xs font-semibold text-slate-600 mb-1">
                  Código RA
                </label>
                <input
                  id="ra-code-input"
                  type="text"
                  required
                  value={raCode}
                  onChange={(e) => setRaCode(e.target.value)}
                  placeholder="Ej. RA-1"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label htmlFor="ra-level-select" className="block text-xs font-semibold text-slate-600 mb-1">
                  Nivel de contribución
                </label>
                <select
                  id="ra-level-select"
                  value={raLevel}
                  onChange={(e) => setRaLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="Alto">Alto</option>
                  <option value="Medio">Medio</option>
                  <option value="Bajo">Bajo</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ra-desc-textarea" className="block text-xs font-semibold text-slate-600 mb-1">
                Descripción del Resultado de Aprendizaje
              </label>
              <textarea
                id="ra-desc-textarea"
                rows={3}
                required
                value={raDescription}
                onChange={(e) => setRaDescription(e.target.value)}
                placeholder="Describe el resultado de aprendizaje esperado para esta asignatura..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white font-semibold text-sm shadow-xs transition cursor-pointer"
          >
            Guardar Asignación de Materia y RA
          </button>
        </form>
      </div>

      {/* Right column: Deployed / Expandable List of Teachers */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#0B2545]">Lista de Profesores</h3>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200 text-xs font-bold">
                {filteredTeachers.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Despliega cada docente para ver sus materias asignadas y sus Resultados de Aprendizaje.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExpandAll}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            {expandedTeacherIds.length === filteredTeachers.length && filteredTeachers.length > 0
              ? 'Contraer todos'
              : 'Desplegar todos'}
          </button>
        </div>

        {/* Filters */}
        <div className="px-6 py-3.5 bg-slate-50/70 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={teacherSearch}
              onChange={(e) => setTeacherSearch(e.target.value)}
              placeholder="Buscar profesor por nombre, correo o especialidad..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>
          <div>
            <select
              value={teacherFacultyFilter}
              onChange={(e) => setTeacherFacultyFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              {teacherFaculties.map((fac) => (
                <option key={fac} value={fac}>
                  {fac === 'ALL' ? 'Todas las facultades' : `Facultad ${fac}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Expandable teachers list */}
        <div className="divide-y divide-slate-200">
          {filteredTeachers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No se encontraron profesores con los criterios de búsqueda.
            </div>
          ) : (
            filteredTeachers.map((teacher) => {
              const assignedSubjects = subjectsByTeacher[teacher.teacherId] || [];
              const totalTeacherRAs = assignedSubjects.reduce((sum, s) => sum + s.ras.length, 0);
              const isExpanded = expandedTeacherIds.includes(teacher.teacherId);
              const isSelected = selectedTeacherId === teacher.teacherId;

              return (
                <div
                  key={teacher.teacherId}
                  className={`transition ${isSelected ? 'bg-blue-50/40' : 'bg-white'}`}
                >
                  <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExpandTeacher(teacher.teacherId)}
                      className="flex items-start gap-3 text-left flex-1 cursor-pointer group"
                    >
                      <span
                        className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border transition shrink-0 ${
                          isExpanded
                            ? 'bg-[#0B2545] text-white border-[#0B2545]'
                            : 'bg-slate-100 text-slate-600 border-slate-200 group-hover:bg-slate-200'
                        }`}
                      >
                        {isExpanded ? '▾' : '▸'}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 group-hover:text-[#1D4ED8] transition">
                            {teacher.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                            {teacher.faculty}
                          </span>
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-full bg-[#1D4ED8] text-white text-[10px] font-bold uppercase tracking-wider">
                              Seleccionado
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {teacher.email} · {teacher.specialty}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                        {assignedSubjects.length} {assignedSubjects.length === 1 ? 'materia' : 'materias'}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1D4ED8] border border-blue-200 text-xs font-bold">
                        {totalTeacherRAs} RA
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectTeacherFromList(teacher.teacherId)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#0B2545] text-white'
                            : 'bg-white border border-slate-300 hover:border-[#1D4ED8] hover:text-[#1D4ED8] text-slate-700'
                        }`}
                      >
                        {isSelected ? 'En formulario' : 'Asignar'}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-6 pb-5 pl-6 sm:pl-15 space-y-2.5">
                      {assignedSubjects.length === 0 ? (
                        <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
                          <p className="text-xs text-slate-500">
                            Este profesor aún no tiene materias asignadas en el término actual.
                          </p>
                          <button
                            type="button"
                            onClick={() => handleSelectTeacherFromList(teacher.teacherId)}
                            className="px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                          >
                            Seleccionar para asignar primera materia
                          </button>
                        </div>
                      ) : (
                        assignedSubjects.map((subj) => (
                          <div
                            key={subj.id}
                            className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0B2545] text-white">
                                    {subj.code}
                                  </span>
                                  <span className="font-semibold text-sm text-slate-900">
                                    {subj.name}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  {subj.degree} · {subj.semester} · {subj.credits} créditos
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => onInspectSubject?.(subj)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-[#1D4ED8] text-slate-700 text-xs font-semibold transition cursor-pointer"
                              >
                                Ver Matriz RA
                              </button>
                            </div>

                            <div className="space-y-1.5">
                              {subj.ras.map((ra) => (
                                <div
                                  key={ra.code}
                                  className="flex items-start justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
                                >
                                  <div className="flex items-start gap-2">
                                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-[#1D4ED8] font-bold text-[11px] shrink-0">
                                      {ra.code}
                                    </span>
                                    <span className="text-slate-700 leading-relaxed">
                                      {ra.description}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                        ra.level === 'Alto'
                                          ? 'bg-blue-100 text-blue-800'
                                          : ra.level === 'Medio'
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-slate-200 text-slate-700'
                                      }`}
                                    >
                                      {ra.level}
                                    </span>
                                    {subj.ras.length > 1 && (
                                      <button
                                        type="button"
                                        title={`Quitar ${ra.code} de ${subj.code}`}
                                        onClick={() => removeRAFromSubject(subj.id, ra.code)}
                                        className="w-5 h-5 rounded hover:bg-red-100 text-slate-400 hover:text-red-600 flex items-center justify-center text-xs font-bold transition cursor-pointer"
                                      >
                                        ✕
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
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
