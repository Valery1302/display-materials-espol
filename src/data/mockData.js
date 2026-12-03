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

export const SUBJECTS_DATA = [
  {
    id: 'SOFG-1005',
    code: 'SOFG1005',
    name: 'Ingeniería de Software II',
    faculty: 'FIEC',
    degree: 'Ingeniería en Computación',
    semester: '2026 - II Término',
    teacherId: 'TCH-101',
    teacherName: 'MSc. Carlos Mendoza',
    canvasCourseId: 'CV-40821',
    credits: 3,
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
    teacherId: 'TCH-101',
    teacherName: 'MSc. Carlos Mendoza',
    canvasCourseId: 'CV-40890',
    credits: 3,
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
    teacherId: 'TCH-102',
    teacherName: 'Ing. Ana María Villacís',
    canvasCourseId: 'CV-40915',
    credits: 3,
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
    teacherId: 'TCH-102',
    teacherName: 'Ing. Ana María Villacís',
    canvasCourseId: 'CV-41002',
    credits: 3,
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
];