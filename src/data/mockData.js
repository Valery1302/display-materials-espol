const DEMO_PASS_PREFIX = 'Demo';
const DEMO_PASS_YEAR = '2026*';
const buildDemoPassword = (label) => `${label}${DEMO_PASS_PREFIX}${DEMO_PASS_YEAR}`;

export const MOCK_USERS = [
  {
    id: 'usr-admin-01',
    name: 'Ing. Miguel Briones',
    email: 'mbriones@espol.edu.ec',
    password: buildDemoPassword('Admin'),
    role: 'admin',
    roleLabel: 'Administrador / Planificación Académica',
    department: 'Dirección de Acreditación y Rankings (DAR)',
  },
  {
    id: 'usr-doc-01',
    name: 'MSc. Carlos Mendoza',
    email: 'cmendoza@espol.edu.ec',
    password: buildDemoPassword('Docente'),
    role: 'teacher',
    roleLabel: 'Profesor / Docente',
    faculty: 'FIEC',
    teacherId: 'TCH-101',
  },
  {
    id: 'usr-doc-02',
    name: 'Ing. Ana María Villacís',
    email: 'avillacis@espol.edu.ec',
    password: buildDemoPassword('Docente'),
    role: 'teacher',
    roleLabel: 'Profesor / Docente',
    faculty: 'FIEC',
    teacherId: 'TCH-102',
  },
];

export const TEACHERS_DATA = [
  {
    teacherId: 'TCH-101',
    name: 'MSc. Carlos Mendoza',
    email: 'cmendoza@espol.edu.ec',
    faculty: 'FIEC',
    specialty: 'Ingeniería de Software y Sistemas Operativos',
    status: 'Activo',
  },
  {
    teacherId: 'TCH-102',
    name: 'Ing. Ana María Villacís',
    email: 'avillacis@espol.edu.ec',
    faculty: 'FIEC',
    specialty: 'Sistemas de Información y Gestión Tecnológica',
    status: 'Activo',
  },
  {
    teacherId: 'TCH-103',
    name: 'PhD. Roberto Andrade',
    email: 'randrade@espol.edu.ec',
    faculty: 'FIEC',
    specialty: 'Inteligencia Artificial y Ciencia de Datos',
    status: 'Activo',
  },
  {
    teacherId: 'TCH-104',
    name: 'MSc. Valeria Paredes',
    email: 'vparedes@espol.edu.ec',
    faculty: 'FIEC',
    specialty: 'Redes de Computadoras y Ciberseguridad',
    status: 'Activo',
  },
  {
    teacherId: 'TCH-105',
    name: 'Mgtr. Jorge Zambrano',
    email: 'jzambrano@espol.edu.ec',
    faculty: 'FCSH',
    specialty: 'Gestión de Proyectos e Innovación Empresarial',
    status: 'Activo',
  },
];

export const RA_CATALOG = [
  {
    code: 'RA-1',
    description:
      'Diseñar arquitecturas de software modulares aplicando patrones de diseño, principios SOLID y estándares de calidad.',
    level: 'Alto',
  },
  {
    code: 'RA-2',
    description:
      'Implementar estrategias de pruebas basadas en riesgos, integración continua y despliegue automatizado.',
    level: 'Alto',
  },
  {
    code: 'RA-3',
    description:
      'Colaborar eficazmente en equipos ágiles gestionando requisitos, alcance y entregables con clientes reales.',
    level: 'Medio',
  },
  {
    code: 'RA-4',
    description:
      'Desarrollar soluciones concurrentes y distribuidas previniendo condiciones de carrera y cuellos de botella.',
    level: 'Alto',
  },
  {
    code: 'RA-5',
    description:
      'Evaluar controles de seguridad, gobernanza de datos y cumplimiento normativo en plataformas empresariales.',
    level: 'Medio',
  },
  {
    code: 'RA-6',
    description:
      'Aplicar métodos analíticos, aprendizaje automático y visualización de datos para la toma de decisiones.',
    level: 'Alto',
  },
];

export const SUBJECTS_DATA = [
  {
    id: 'SOFG-1005',
    code: 'SOFG1005',
    name: 'Ingeniería de Software II',
    faculty: 'FIEC',
    degree: 'Ingeniería en Computación',
    semester: '2026 - II Término',
    parallel: 'Par. 1',
    curriculumLevel: 'Nivel 300-II',
    teacherId: 'TCH-101',
    teacherName: 'MSc. Carlos Mendoza',
    canvasCourseId: 'CV-40821',
    credits: 3,
    progress: 100,
    portfolioStatus: 'Completo',
    evaluationContext: {
      instrument: 'Proyecto Técnico Final + Rúbrica de Arquitectura y CI/CD',
      maxScore: '30.00 / 100 puntos',
      justification:
        'Los estudiantes diseñaron e implementaron un sistema web modular aplicando principios SOLID, pruebas automatizadas y despliegue continuo.',
    },
    evidences: {
      coursePolicy: 'Politica_SOFG1005_2026.pdf',
      highSample: 'Muestra_Alto_SOFG1005.pdf',
      mediumSample: 'Muestra_Medio_SOFG1005.pdf',
      lowSample: 'Muestra_Bajo_SOFG1005.pdf',
    },
    auditHistory: [
      { date: '2026-10-12', event: 'Matriz RA vinculada desde Planificación DAR' },
      { date: '2026-11-18', event: 'Política del curso y muestras (Alto, Medio, Bajo) cargadas' },
      { date: '2026-11-29', event: 'Portafolio validado y entregado al módulo DAR (100%)' },
    ],
    ras: [
      {
        code: 'RA-1',
        description:
          'Diseñar arquitecturas de software modulares aplicando patrones de diseño, principios SOLID y estándares de calidad.',
        level: 'Alto',
      },
      {
        code: 'RA-2',
        description:
          'Implementar estrategias de pruebas basadas en riesgos, integración continua y despliegue automatizado.',
        level: 'Alto',
      },
      {
        code: 'RA-3',
        description:
          'Colaborar eficazmente en equipos ágiles gestionando requisitos con clientes reales.',
        level: 'Medio',
      },
    ],
    canvasModules: [
      {
        id: 'MOD-01',
        title: 'Módulo 1: Arquitectura y Decisiones (ADRs)',
        status: 'Publicado',
        activities: [
          { id: 'ACT-1', name: 'Taller 1: Diagramas de Componentes y Despliegue', type: 'Tarea', alignedRA: 'RA-1' },
          { id: 'ACT-2', name: 'Control de Lectura: Clean Architecture', type: 'Evaluación', alignedRA: 'RA-1' },
        ],
      },
      {
        id: 'MOD-02',
        title: 'Módulo 2: Testing Basado en Riesgos y CI/CD',
        status: 'Publicado',
        activities: [
          { id: 'ACT-3', name: 'Laboratorio: Pruebas Unitarias e Integración con Vitest', type: 'Laboratorio', alignedRA: 'RA-2' },
          { id: 'ACT-4', name: 'Entrega Avance Midterm: Display Materials', type: 'Proyecto', alignedRA: 'RA-3' },
        ],
      },
    ],
  },
  {
    id: 'CCPG-1052',
    code: 'CCPG1052',
    name: 'Sistemas Operativos',
    faculty: 'FIEC',
    degree: 'Ingeniería en Computación',
    semester: '2026 - II Término',
    parallel: 'Par. 2',
    curriculumLevel: 'Nivel 300-I',
    teacherId: 'TCH-101',
    teacherName: 'MSc. Carlos Mendoza',
    canvasCourseId: 'CV-40890',
    credits: 3,
    progress: 65,
    portfolioStatus: 'Muestras Incompletas',
    evaluationContext: {
      instrument: 'Laboratorio de Concurrencia Pthreads y Examen Parcial',
      maxScore: '25.00 / 100 puntos',
      justification:
        'Se evaluó la implementación segura de hilos, semáforos y prevención de condiciones de carrera en entorno POSIX/Linux.',
    },
    evidences: {
      coursePolicy: 'Politica_CCPG1052.pdf',
      highSample: 'Muestra_Alto_SO.pdf',
      mediumSample: 'Muestra_Medio_SO.pdf',
      lowSample: null,
    },
    auditHistory: [
      { date: '2026-10-14', event: 'Matriz RA sincronizada con Canvas LMS' },
      { date: '2026-11-22', event: 'Carga parcial: faltante muestra de rendimiento bajo' },
    ],
    ras: [
      {
        code: 'RA-1',
        description:
          'Analizar la gestión de procesos, hilos, planificación de CPU y sincronización en sistemas concurrentes.',
        level: 'Alto',
      },
      {
        code: 'RA-4',
        description:
          'Desarrollar programas concurrentes en entorno POSIX/Linux previniendo condiciones de carrera y deadlocks.',
        level: 'Alto',
      },
    ],
    canvasModules: [
      {
        id: 'MOD-10',
        title: 'Módulo 1: Procesos y Concurrencia con Pthreads',
        status: 'Publicado',
        activities: [
          { id: 'ACT-11', name: 'Práctica 2: MergeSort Concurrente en C', type: 'Laboratorio', alignedRA: 'RA-4' },
          { id: 'ACT-12', name: 'Examen Parcial: Planificación y Semáforos', type: 'Evaluación', alignedRA: 'RA-1' },
        ],
      },
    ],
  },
  {
    id: 'SIST-1014',
    code: 'SIST1014',
    name: 'Sistemas de Información',
    faculty: 'FIEC',
    degree: 'Ingeniería en Computación',
    semester: '2026 - II Término',
    parallel: 'Par. 1',
    curriculumLevel: 'Nivel 200-II',
    teacherId: 'TCH-102',
    teacherName: 'Ing. Ana María Villacís',
    canvasCourseId: 'CV-40915',
    credits: 3,
    progress: 100,
    portfolioStatus: 'Completo',
    evaluationContext: {
      instrument: 'Caso de Estudio RBAC y Modelado BPMN de Procesos',
      maxScore: '20.00 / 100 puntos',
      justification:
        'Los equipos modelaron flujos de información institucionales y definieron controles de seguridad y gobernanza de datos.',
    },
    evidences: {
      coursePolicy: 'Politica_SIST1014.pdf',
      highSample: 'Evidencia_Alto_SIST1014.pdf',
      mediumSample: 'Evidencia_Medio_SIST1014.pdf',
      lowSample: 'https://canvas.espol.edu.ec/courses/40915/submissions/low-sample',
    },
    auditHistory: [
      { date: '2026-10-10', event: 'Asignación de curso y RA-2 / RA-5 confirmada' },
      { date: '2026-11-26', event: 'Portafolio completo enviado a revisión DAR (100%)' },
    ],
    ras: [
      {
        code: 'RA-2',
        description:
          'Modelar procesos organizacionales y flujos de información alineados a los objetivos estratégicos.',
        level: 'Alto',
      },
      {
        code: 'RA-5',
        description:
          'Evaluar controles de seguridad, gobernanza de datos y cumplimiento normativo en plataformas empresariales.',
        level: 'Medio',
      },
    ],
    canvasModules: [
      {
        id: 'MOD-20',
        title: 'Módulo 1: Gobernanza y Seguridad de Datos',
        status: 'Publicado',
        activities: [
          { id: 'ACT-21', name: 'Caso de Estudio: Control de Acceso Basado en Roles (RBAC)', type: 'Tarea', alignedRA: 'RA-5' },
          { id: 'ACT-22', name: 'Modelado BPMN de Procesos Académicos', type: 'Proyecto', alignedRA: 'RA-2' },
        ],
      },
    ],
  },
  {
    id: 'ADMG-1002',
    code: 'ADMG1002',
    name: 'Gestión de Proyectos Tecnológicos',
    faculty: 'FCSH',
    degree: 'Administración de Empresas',
    semester: '2026 - II Término',
    parallel: 'Par. 3',
    curriculumLevel: 'Nivel 300-II',
    teacherId: 'TCH-102',
    teacherName: 'Ing. Ana María Villacís',
    canvasCourseId: 'CV-41002',
    credits: 3,
    progress: 30,
    portfolioStatus: 'Alerta Crítica',
    evaluationContext: {
      instrument: 'Acta de Constitución y Matriz de Riesgos',
      maxScore: '15.00 / 100 puntos',
      justification: '',
    },
    evidences: {
      coursePolicy: 'Politica_ADMG1002.pdf',
      highSample: null,
      mediumSample: null,
      lowSample: null,
    },
    auditHistory: [
      { date: '2026-10-15', event: 'Curso vinculado en ruta DAR' },
      { date: '2026-11-28', event: 'Alerta automática: 3 muestras de rendimiento pendientes' },
    ],
    ras: [
      {
        code: 'RA-3',
        description:
          'Planificar alcance, cronograma, riesgos y entregables de proyectos aplicando marcos ágiles e híbridos.',
        level: 'Alto',
      },
    ],
    canvasModules: [
      {
        id: 'MOD-30',
        title: 'Módulo 1: Planificación de Sprints y Gestión de Alcance',
        status: 'Borrador',
        activities: [
          { id: 'ACT-31', name: 'Acta de Constitución y Matriz de Riesgos', type: 'Tarea', alignedRA: 'RA-3' },
        ],
      },
    ],
  },
  {
    id: 'CCPG-1055',
    code: 'CCPG1055',
    name: 'Inteligencia Artificial',
    faculty: 'FIEC',
    degree: 'Ingeniería en Computación',
    semester: '2026 - II Término',
    parallel: 'Par. 1',
    curriculumLevel: 'Nivel 400-I',
    teacherId: 'TCH-103',
    teacherName: 'PhD. Roberto Andrade',
    canvasCourseId: 'CV-41108',
    credits: 3,
    progress: 75,
    portfolioStatus: 'En Desarrollo',
    evaluationContext: {
      instrument: 'Laboratorio de Modelos Predictivos con Scikit-Learn',
      maxScore: '20.00 / 100 puntos',
      justification:
        'Los estudiantes entrenaron y validaron modelos de clasificación supervisada interpretando métricas de precisión y recall.',
    },
    evidences: {
      coursePolicy: 'Politica_CCPG1055.pdf',
      highSample: 'Muestra_Alto_IA.pdf',
      mediumSample: null,
      lowSample: 'Muestra_Bajo_IA.pdf',
    },
    auditHistory: [
      { date: '2026-10-18', event: 'Matriz RA-6 configurada' },
      { date: '2026-11-25', event: 'Cargadas muestras Alto y Bajo; pendiente muestra Medio' },
    ],
    ras: [
      {
        code: 'RA-6',
        description:
          'Aplicar métodos analíticos, aprendizaje automático y visualización de datos para la toma de decisiones.',
        level: 'Alto',
      },
    ],
    canvasModules: [
      {
        id: 'MOD-40',
        title: 'Módulo 1: Búsqueda Heurística y Modelos Predictivos',
        status: 'Publicado',
        activities: [
          { id: 'ACT-41', name: 'Laboratorio: Clasificación Supervisada con Scikit-Learn', type: 'Laboratorio', alignedRA: 'RA-6' },
        ],
      },
    ],
  },
];

export const SUBJECT_TEMPLATES = [
  {
    code: 'TELG1012',
    name: 'Seguridad en Redes',
    faculty: 'FIEC',
    degree: 'Ingeniería en Telemática',
    credits: 3,
  },
  {
    code: 'CCPG1043',
    name: 'Sistemas de Bases de Datos',
    faculty: 'FIEC',
    degree: 'Ingeniería en Computación',
    credits: 3,
  },
  {
    code: 'SOFG1008',
    name: 'Diseño de Interfaces Humano-Computador',
    faculty: 'FIEC',
    degree: 'Ingeniería en Computación',
    credits: 3,
  },
  {
    code: 'ADMG1010',
    name: 'Innovación y Emprendimiento Tecnológico',
    faculty: 'FCSH',
    degree: 'Administración de Empresas',
    credits: 3,
  },
];