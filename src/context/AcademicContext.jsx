import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { RA_CATALOG, SUBJECTS_DATA, TEACHERS_DATA } from '../data/mockData';

const AcademicContext = createContext(null);

const SUBJECTS_STORAGE_KEY = 'display_materials_subjects_v2';

const loadInitialSubjects = () => {
  try {
    const saved = localStorage.getItem(SUBJECTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial mock data
  }
  return SUBJECTS_DATA;
};

export function AcademicProvider({ children }) {
  const [subjects, setSubjects] = useState(loadInitialSubjects);
  const teachers = TEACHERS_DATA;
  const raCatalog = RA_CATALOG;

  useEffect(() => {
    try {
      localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(subjects));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [subjects]);

  const assignExistingSubject = useCallback(
    ({ subjectId, teacherId, raEntry }) => {
      const teacher = teachers.find((t) => t.teacherId === teacherId);
      if (!teacher) {
        return { ok: false, message: 'Selecciona un profesor válido de la lista.' };
      }

      const existingSubject = subjects.find((s) => s.id === subjectId);
      if (!existingSubject) {
        return { ok: false, message: 'Selecciona una materia válida.' };
      }

      setSubjects((prev) =>
        prev.map((subj) => {
          if (subj.id !== subjectId) return subj;

          const normalizedCode = raEntry.code.trim().toUpperCase();
          const hasRA = subj.ras.some((ra) => ra.code.toUpperCase() === normalizedCode);
          const updatedRAs = hasRA
            ? subj.ras.map((ra) =>
                ra.code.toUpperCase() === normalizedCode
                  ? {
                      code: normalizedCode,
                      description: raEntry.description.trim(),
                      level: raEntry.level,
                    }
                  : ra
              )
            : [
                ...subj.ras,
                {
                  code: normalizedCode,
                  description: raEntry.description.trim(),
                  level: raEntry.level,
                },
              ];

          return {
            ...subj,
            teacherId: teacher.teacherId,
            teacherName: teacher.name,
            ras: updatedRAs,
            auditHistory: [
              ...(subj.auditHistory || []),
              {
                date: new Date().toISOString().slice(0, 10),
                event: `Actualización DAR: asignado a ${teacher.name} con ${normalizedCode}`,
              },
            ],
          };
        })
      );

      return {
        ok: true,
        message: `Se asignó ${existingSubject.code} (${existingSubject.name}) con ${raEntry.code.trim().toUpperCase()} a ${teacher.name}.`,
      };
    },
    [subjects, teachers]
  );

  const createAndAssignSubject = useCallback(
    ({ code, name, faculty, degree, semester, credits, teacherId, raEntry }) => {
      const teacher = teachers.find((t) => t.teacherId === teacherId);
      if (!teacher) {
        return { ok: false, message: 'Selecciona un profesor válido de la lista.' };
      }

      const cleanCode = code.trim().toUpperCase();
      const cleanName = name.trim();
      if (!cleanCode || !cleanName) {
        return { ok: false, message: 'Ingresa el código y nombre de la materia.' };
      }

      const duplicate = subjects.find((s) => s.code.toUpperCase() === cleanCode);
      if (duplicate) {
        return {
          ok: false,
          message: `La materia ${cleanCode} ya existe. Usa el modo "Materia existente" para reasignarla o añadirle un RA.`,
        };
      }

      const normalizedRACode = raEntry.code.trim().toUpperCase();
      const randomCanvasNum = 41200 + Math.floor(Math.random() * 800);
      const newSubject = {
        id: `${cleanCode}-${Date.now()}`,
        code: cleanCode,
        name: cleanName,
        faculty: faculty.trim() || teacher.faculty,
        degree: degree.trim() || 'Ingeniería en Computación',
        semester: semester.trim() || '2026 - II Término',
        parallel: 'Par. 1',
        curriculumLevel: 'Nivel 300-I',
        teacherId: teacher.teacherId,
        teacherName: teacher.name,
        canvasCourseId: `CV-${randomCanvasNum}`,
        credits: Number(credits) || 3,
        progress: 25,
        portfolioStatus: 'Alerta Crítica',
        evaluationContext: {
          instrument: 'Pendiente de registro por el docente',
          maxScore: 'Por definir',
          justification: '',
        },
        evidences: {
          coursePolicy: null,
          highSample: null,
          mediumSample: null,
          lowSample: null,
        },
        auditHistory: [
          {
            date: new Date().toISOString().slice(0, 10),
            event: `Asignatura asignada a ${teacher.name} con ${normalizedRACode}`,
          },
        ],
        ras: [
          {
            code: normalizedRACode,
            description: raEntry.description.trim(),
            level: raEntry.level,
          },
        ],
        canvasModules: [
          {
            id: `MOD-${Date.now()}`,
            title: `Módulo 1: Introducción y Planificación (${cleanCode})`,
            status: 'Borrador',
            activities: [
              {
                id: `ACT-${Date.now()}`,
                name: `Evaluación diagnóstica alineada a ${normalizedRACode}`,
                type: 'Tarea',
                alignedRA: normalizedRACode,
              },
            ],
          },
        ],
      };

      setSubjects((prev) => [newSubject, ...prev]);

      return {
        ok: true,
        message: `Se registró y asignó ${cleanCode} (${cleanName}) con ${normalizedRACode} a ${teacher.name}.`,
      };
    },
    [subjects, teachers]
  );

  const removeRAFromSubject = useCallback((subjectId, raCode) => {
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== subjectId) return subj;
        if (subj.ras.length <= 1) return subj;
        return {
          ...subj,
          ras: subj.ras.filter((ra) => ra.code !== raCode),
        };
      })
    );
  }, []);

  const saveSubjectPortfolio = useCallback(
    (subjectId, payload) => {
      const {
        baseConfirmed = false,
        evaluationContext = {},
        evidences = {},
        linkedActivity = null,
        selectedRACode = '',
        submitFinal = false,
      } = payload;

      const hasInstrument = Boolean(evaluationContext.instrument?.trim());
      const hasMaxScore = Boolean(evaluationContext.maxScore?.trim());
      const hasJustification = Boolean(evaluationContext.justification?.trim());
      const hasPolicy = Boolean(evidences.coursePolicy);
      const hasHigh = Boolean(evidences.highSample);
      const hasMedium = Boolean(evidences.mediumSample);
      const hasLow = Boolean(evidences.lowSample);

      // Compute weighted completion percentage (0..100)
      let computedProgress = 0;
      if (baseConfirmed) computedProgress += 15;
      if (hasPolicy) computedProgress += 15;
      if (hasInstrument && hasMaxScore && hasJustification) {
        computedProgress += 25;
      } else if (hasInstrument || hasMaxScore || hasJustification) {
        computedProgress += 10;
      }
      if (hasHigh) computedProgress += 15;
      if (hasMedium) computedProgress += 15;
      if (hasLow) computedProgress += 15;

      const finalProgress = submitFinal ? 100 : Math.min(95, computedProgress);

      let statusLabel = 'En Edición';
      if (submitFinal || finalProgress >= 100) {
        statusLabel = 'Completo';
      } else if (finalProgress >= 50) {
        statusLabel = !hasHigh || !hasMedium || !hasLow ? 'Muestras Incompletas' : 'En Desarrollo';
      } else {
        statusLabel = 'Alerta Crítica';
      }

      const today = new Date().toISOString().slice(0, 10);
      const historyMessage = submitFinal
        ? `Portafolio validado, firmado digitalmente y enviado al módulo DAR (${selectedRACode || 'RA'}, 100%)`
        : `Avance parcial guardado por el docente (${finalProgress}% — ${statusLabel})`;

      setSubjects((prev) =>
        prev.map((subj) => {
          if (subj.id !== subjectId) return subj;
          return {
            ...subj,
            baseConfirmed,
            linkedActivity,
            progress: finalProgress,
            portfolioStatus: statusLabel,
            evaluationContext: {
              instrument: evaluationContext.instrument?.trim() || '',
              maxScore: evaluationContext.maxScore?.trim() || '',
              justification: evaluationContext.justification?.trim() || '',
              notes: evaluationContext.notes?.trim() || '',
            },
            evidences: {
              coursePolicy: evidences.coursePolicy || null,
              highSample: evidences.highSample || null,
              mediumSample: evidences.mediumSample || null,
              lowSample: evidences.lowSample || null,
            },
            auditHistory: [
              ...(subj.auditHistory || []),
              { date: today, event: historyMessage },
            ],
          };
        })
      );

      return {
        ok: true,
        progress: finalProgress,
        portfolioStatus: statusLabel,
      };
    },
    []
  );

  const requestBaseDataAdjustment = useCallback((subjectId, observation) => {
    const cleanObs = observation?.trim();
    if (!cleanObs) return;
    const today = new Date().toISOString().slice(0, 10);
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== subjectId) return subj;
        return {
          ...subj,
          auditHistory: [
            ...(subj.auditHistory || []),
            {
              date: today,
              event: `Solicitud docente de corrección de datos base: "${cleanObs}"`,
            },
          ],
        };
      })
    );
  }, []);

  const resetAcademicData = useCallback(() => {
    setSubjects(SUBJECTS_DATA);
    localStorage.removeItem(SUBJECTS_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      subjects,
      teachers,
      raCatalog,
      assignExistingSubject,
      createAndAssignSubject,
      removeRAFromSubject,
      saveSubjectPortfolio,
      requestBaseDataAdjustment,
      resetAcademicData,
    }),
    [
      subjects,
      teachers,
      raCatalog,
      assignExistingSubject,
      createAndAssignSubject,
      removeRAFromSubject,
      saveSubjectPortfolio,
      requestBaseDataAdjustment,
      resetAcademicData,
    ]
  );

  return <AcademicContext.Provider value={value}>{children}</AcademicContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAcademic() {
  const context = useContext(AcademicContext);
  if (!context) {
    throw new Error('useAcademic debe utilizarse dentro de un AcademicProvider');
  }
  return context;
}
