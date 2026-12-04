import {
  AttendanceSession,
  Course,
  CourseEnrollmentRosterEntry,
  GradeRecord,
  HistoricalPeriodReportRow,
  StudentProfile,
} from '../types/academic';

export const MAX_ENROLLMENT_CREDITS = 30;

export const DEMO_STUDENT: StudentProfile = {
  id: 'est-darien',
  name: 'Darien Carrasco',
  rut: '20.845.319-7',
  email: 'darien.carrasco@upsur.cl',
  career: 'Ingeniería en Informática',
  shortCareer: 'Ing. en Informática',
  faculty: 'Facultad de Ingeniería y Tecnología',
  academicStatus: 'Regular',
  currentPeriod: '2026-2',
  cohort: 2024,
  approvedCourses: [
    'INF-101',
    'INF-202',
    'INF-204',
    'INF-205',
    'INF-206',
    'MAT-201',
  ],
};

export const DEMO_TEACHER = {
  name: 'Dr. Rodrigo Villalobos',
  email: 'rodrigo.villalobos.docente@upsur.cl',
  subtitle: 'Docente · Ing. en Informática',
  assignedCourseCodes: ['INF-210', 'INF-304'],
};

export const DEMO_DIRECTOR = {
  name: 'Mg. Carolina Valdivia',
  email: 'carolina.valdivia.director@upsur.cl',
  subtitle: 'Directora de Carrera · Ing. en Informática',
};

export const INITIAL_ENROLLED_COURSES: Course[] = [
  {
    id: 'inf-210',
    code: 'INF-210',
    name: 'Sistemas Operativos',
    professor: 'Dr. Rodrigo Villalobos',
    credits: 5,
    totalSeats: 35,
    availableSeats: 6,
    prerequisite: { code: 'INF-205', name: 'Programación Orientada a Objetos' },
    semesterLevel: 5,
    isPreEnrolled: true,
    blocks: [
      { day: 'Jueves', startTime: '08:30', endTime: '10:00', room: 'Sala B-302' },
      { day: 'Viernes', startTime: '08:30', endTime: '10:00', room: 'Lab C-101' },
    ],
  },
];

export const INITIAL_COURSE_CATALOG: Course[] = [
  {
    id: 'inf-301',
    code: 'INF-301',
    name: 'Ingeniería de Requisitos',
    professor: 'Mg. Carolina Valdivia',
    credits: 5,
    totalSeats: 35,
    availableSeats: 5,
    prerequisite: { code: 'INF-204', name: 'Análisis de Sistemas' },
    semesterLevel: 5,
    blocks: [
      { day: 'Lunes', startTime: '08:30', endTime: '10:00', room: 'Sala B-204' },
      { day: 'Miércoles', startTime: '08:30', endTime: '10:00', room: 'Sala B-204' },
    ],
  },
  {
    id: 'inf-304',
    code: 'INF-304',
    name: 'Arquitectura de Software',
    professor: 'Dr. Rodrigo Villalobos',
    credits: 6,
    totalSeats: 35,
    availableSeats: 11,
    prerequisite: { code: 'INF-204', name: 'Análisis de Sistemas' },
    semesterLevel: 6,
    blocks: [
      { day: 'Lunes', startTime: '08:30', endTime: '10:00', room: 'Sala A-301' },
      { day: 'Viernes', startTime: '10:15', endTime: '11:45', room: 'Sala A-301' },
    ],
  },
  {
    id: 'inf-306',
    code: 'INF-306',
    name: 'Base de Datos Avanzada',
    professor: 'Ing. Francisca Muñoz',
    credits: 5,
    totalSeats: 35,
    availableSeats: 8,
    prerequisite: { code: 'INF-202', name: 'Modelamiento de Datos' },
    semesterLevel: 5,
    blocks: [
      { day: 'Martes', startTime: '10:15', endTime: '11:45', room: 'Lab C-102' },
      { day: 'Jueves', startTime: '10:15', endTime: '11:45', room: 'Lab C-102' },
    ],
  },
  {
    id: 'inf-308',
    code: 'INF-308',
    name: 'Gestión Ágil de Proyectos',
    professor: 'Mg. Sebastián Alarcón',
    credits: 4,
    totalSeats: 35,
    availableSeats: 14,
    prerequisite: null,
    semesterLevel: 5,
    blocks: [
      { day: 'Miércoles', startTime: '14:30', endTime: '16:00', room: 'Sala B-105' },
      { day: 'Viernes', startTime: '14:30', endTime: '16:00', room: 'Sala B-105' },
    ],
  },
  {
    id: 'inf-401',
    code: 'INF-401',
    name: 'Seguridad Informática',
    professor: 'Dr. Patricio Riquelme',
    credits: 5,
    totalSeats: 35,
    availableSeats: 0,
    prerequisite: { code: 'INF-206', name: 'Redes de Datos' },
    semesterLevel: 7,
    blocks: [
      { day: 'Martes', startTime: '18:15', endTime: '19:45', room: 'Lab C-201' },
      { day: 'Sábado', startTime: '10:15', endTime: '11:45', room: 'Lab C-201' },
    ],
  },
  {
    id: 'inf-405',
    code: 'INF-405',
    name: 'Inteligencia Artificial',
    professor: 'Dra. Daniela Paredes',
    credits: 6,
    totalSeats: 35,
    availableSeats: 9,
    prerequisite: { code: 'MAT-302', name: 'Estadística Computacional' },
    semesterLevel: 7,
    blocks: [
      { day: 'Jueves', startTime: '16:15', endTime: '17:45', room: 'Sala A-402' },
      { day: 'Sábado', startTime: '08:30', endTime: '10:00', room: 'Sala A-402' },
    ],
  },
  {
    id: 'inf-315',
    code: 'INF-315',
    name: 'Computación en la Nube',
    professor: 'Ing. Nicolás Fuentes',
    credits: 5,
    totalSeats: 35,
    availableSeats: 4,
    prerequisite: { code: 'INF-206', name: 'Redes de Datos' },
    semesterLevel: 6,
    blocks: [
      { day: 'Jueves', startTime: '08:30', endTime: '10:00', room: 'Lab C-203' },
      { day: 'Martes', startTime: '16:15', endTime: '17:45', room: 'Lab C-203' },
    ],
  },
];

export const INITIAL_GRADES_SUMMARY: GradeRecord[] = [
  {
    code: 'INF-204',
    name: 'Análisis de Sistemas',
    professor: 'Mg. Carolina Valdivia',
    credits: 5,
    partialGrades: [6.4, 6.0, 6.5],
    average: 6.3,
    attendancePercent: 96,
    status: 'Aprobado',
  },
  {
    code: 'INF-202',
    name: 'Modelamiento de Datos',
    professor: 'Ing. Francisca Muñoz',
    credits: 5,
    partialGrades: [5.9, 6.2, 6.1],
    average: 6.1,
    attendancePercent: 92,
    status: 'Aprobado',
  },
  {
    code: 'INF-206',
    name: 'Redes de Datos',
    professor: 'Dr. Patricio Riquelme',
    credits: 5,
    partialGrades: [5.5, 5.7, 5.9],
    average: 5.7,
    attendancePercent: 89,
    status: 'Aprobado',
  },
];

// Shared active rosters across Teacher & Director & Student (Period 2026-2)
export const INITIAL_ROSTER_RECORDS: CourseEnrollmentRosterEntry[] = [
  // INF-210 Sistemas Operativos (Dr. Rodrigo Villalobos) - includes Darien Carrasco
  {
    studentId: 'est-darien',
    studentName: 'Darien Carrasco',
    rut: '20.845.319-7',
    email: 'darien.carrasco@upsur.cl',
    courseCode: 'INF-210',
    partialGrades: [6.1, 5.8, 6.1],
  },
  {
    studentId: 'est-camila',
    studentName: 'Camila Rojas',
    rut: '21.104.582-3',
    email: 'camila.rojas@upsur.cl',
    courseCode: 'INF-210',
    partialGrades: [5.4, 5.8, 5.6],
  },
  {
    studentId: 'est-matias',
    studentName: 'Matías Hernández',
    rut: '20.619.842-1',
    email: 'matias.hernandez@upsur.cl',
    courseCode: 'INF-210',
    partialGrades: [3.2, 3.6, 3.5],
  },
  {
    studentId: 'est-valentina',
    studentName: 'Valentina Soto',
    rut: '21.390.118-K',
    email: 'valentina.soto@upsur.cl',
    courseCode: 'INF-210',
    partialGrades: [4.5, 4.2, 4.4],
  },
  {
    studentId: 'est-bastian',
    studentName: 'Bastián Morales',
    rut: '20.992.410-5',
    email: 'bastian.morales@upsur.cl',
    courseCode: 'INF-210',
    partialGrades: [3.8, 3.9, 3.7],
  },

  // INF-304 Arquitectura de Software (Dr. Rodrigo Villalobos)
  {
    studentId: 'est-camila',
    studentName: 'Camila Rojas',
    rut: '21.104.582-3',
    email: 'camila.rojas@upsur.cl',
    courseCode: 'INF-304',
    partialGrades: [6.0, 6.2, 5.9],
  },
  {
    studentId: 'est-fernanda',
    studentName: 'Fernanda Araya',
    rut: '20.731.904-8',
    email: 'fernanda.araya@upsur.cl',
    courseCode: 'INF-304',
    partialGrades: [5.1, 4.9, 5.3],
  },
  {
    studentId: 'est-diego',
    studentName: 'Diego Poblete',
    rut: '21.015.673-4',
    email: 'diego.poblete@upsur.cl',
    courseCode: 'INF-304',
    partialGrades: [3.5, 3.4, 3.8],
  },
  {
    studentId: 'est-ignacia',
    studentName: 'Ignacia Contreras',
    rut: '21.488.219-2',
    email: 'ignacia.contreras@upsur.cl',
    courseCode: 'INF-304',
    partialGrades: [6.5, 6.3, 6.7],
  },
  {
    studentId: 'est-tomas',
    studentName: 'Tomás Figueroa',
    rut: '20.512.880-6',
    email: 'tomas.figueroa@upsur.cl',
    courseCode: 'INF-304',
    partialGrades: [4.8, 4.5, 4.6],
  },

  // Additional students in INF-301 & INF-306 for Career Director visibility
  {
    studentId: 'est-diego',
    studentName: 'Diego Poblete',
    rut: '21.015.673-4',
    email: 'diego.poblete@upsur.cl',
    courseCode: 'INF-301',
    partialGrades: [3.9, 3.6, 3.8],
  },
  {
    studentId: 'est-valentina',
    studentName: 'Valentina Soto',
    rut: '21.390.118-K',
    email: 'valentina.soto@upsur.cl',
    courseCode: 'INF-306',
    partialGrades: [4.1, 4.4, 4.3],
  },
  {
    studentId: 'est-fernanda',
    studentName: 'Fernanda Araya',
    rut: '20.731.904-8',
    email: 'fernanda.araya@upsur.cl',
    courseCode: 'INF-306',
    partialGrades: [5.5, 5.7, 5.8],
  },
];

export const INITIAL_ATTENDANCE_SESSIONS: AttendanceSession[] = [
  // INF-210 sessions (3 closed + 1 open today)
  {
    id: 'INF-210_2026-11-19',
    courseCode: 'INF-210',
    date: '2026-11-19',
    label: '19 Nov 2026 · Sesión #12 (Cerrada)',
    closed: true,
    records: {
      'est-darien': 'present',
      'est-camila': 'present',
      'est-matias': 'absent',
      'est-valentina': 'absent',
      'est-bastian': 'present',
    },
  },
  {
    id: 'INF-210_2026-11-26',
    courseCode: 'INF-210',
    date: '2026-11-26',
    label: '26 Nov 2026 · Sesión #13 (Cerrada)',
    closed: true,
    records: {
      'est-darien': 'present',
      'est-camila': 'present',
      'est-matias': 'absent',
      'est-valentina': 'present',
      'est-bastian': 'absent',
    },
  },
  {
    id: 'INF-210_2026-11-28',
    courseCode: 'INF-210',
    date: '2026-11-28',
    label: '28 Nov 2026 · Sesión #14 (Cerrada)',
    closed: true,
    records: {
      'est-darien': 'present',
      'est-camila': 'present',
      'est-matias': 'present',
      'est-valentina': 'absent',
      'est-bastian': 'present',
    },
  },
  {
    id: 'INF-210_2026-12-03',
    courseCode: 'INF-210',
    date: '2026-12-03',
    label: '03 Dic 2026 · Sesión #15 (Hoy · Abierta)',
    closed: false,
    records: {
      'est-darien': 'present',
      'est-camila': 'present',
      'est-matias': 'absent',
      'est-valentina': 'absent',
      'est-bastian': 'present',
    },
  },

  // INF-304 sessions (2 closed + 1 open today)
  {
    id: 'INF-304_2026-11-23',
    courseCode: 'INF-304',
    date: '2026-11-23',
    label: '23 Nov 2026 · Sesión #13 (Cerrada)',
    closed: true,
    records: {
      'est-camila': 'present',
      'est-fernanda': 'present',
      'est-diego': 'absent',
      'est-ignacia': 'present',
      'est-tomas': 'absent',
    },
  },
  {
    id: 'INF-304_2026-11-30',
    courseCode: 'INF-304',
    date: '2026-11-30',
    label: '30 Nov 2026 · Sesión #14 (Cerrada)',
    closed: true,
    records: {
      'est-camila': 'present',
      'est-fernanda': 'present',
      'est-diego': 'present',
      'est-ignacia': 'present',
      'est-tomas': 'present',
    },
  },
  {
    id: 'INF-304_2026-12-03',
    courseCode: 'INF-304',
    date: '2026-12-03',
    label: '03 Dic 2026 · Sesión #15 (Hoy · Abierta)',
    closed: false,
    records: {
      'est-camila': 'present',
      'est-fernanda': 'present',
      'est-diego': 'absent',
      'est-ignacia': 'present',
      'est-tomas': 'present',
    },
  },

  // Sessions for INF-301 & INF-306 so Director metrics calculate consistently
  {
    id: 'INF-301_2026-11-25',
    courseCode: 'INF-301',
    date: '2026-11-25',
    label: '25 Nov 2026 · Sesión #13 (Cerrada)',
    closed: true,
    records: { 'est-diego': 'absent' },
  },
  {
    id: 'INF-301_2026-12-02',
    courseCode: 'INF-301',
    date: '2026-12-02',
    label: '02 Dic 2026 · Sesión #14 (Cerrada)',
    closed: true,
    records: { 'est-diego': 'present' },
  },
  {
    id: 'INF-306_2026-11-26',
    courseCode: 'INF-306',
    date: '2026-11-26',
    label: '26 Nov 2026 · Sesión #13 (Cerrada)',
    closed: true,
    records: { 'est-valentina': 'absent', 'est-fernanda': 'present' },
  },
  {
    id: 'INF-306_2026-12-01',
    courseCode: 'INF-306',
    date: '2026-12-01',
    label: '01 Dic 2026 · Sesión #14 (Cerrada)',
    closed: true,
    records: { 'est-valentina': 'present', 'est-fernanda': 'present' },
  },
];

export const HISTORICAL_REPORT_2026_1: HistoricalPeriodReportRow[] = [
  {
    period: '2026-1',
    courseCode: 'INF-204',
    courseName: 'Análisis de Sistemas',
    enrolledCount: 34,
    approvedRate: 85,
    failedRate: 15,
    absenceRate: 9,
  },
  {
    period: '2026-1',
    courseCode: 'INF-202',
    courseName: 'Modelamiento de Datos',
    enrolledCount: 35,
    approvedRate: 80,
    failedRate: 20,
    absenceRate: 12,
  },
  {
    period: '2026-1',
    courseCode: 'INF-206',
    courseName: 'Redes de Datos',
    enrolledCount: 31,
    approvedRate: 77,
    failedRate: 23,
    absenceRate: 14,
  },
  {
    period: '2026-1',
    courseCode: 'INF-205',
    courseName: 'Programación Orientada a Objetos',
    enrolledCount: 35,
    approvedRate: 74,
    failedRate: 26,
    absenceRate: 16,
  },
];

export const SCHEDULE_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const;

export const SCHEDULE_TIME_SLOTS = [
  { label: '08:30 - 10:00', start: '08:30', end: '10:00' },
  { label: '10:15 - 11:45', start: '10:15', end: '11:45' },
  { label: '12:00 - 13:30', start: '12:00', end: '13:30' },
  { label: '14:30 - 16:00', start: '14:30', end: '16:00' },
  { label: '16:15 - 17:45', start: '16:15', end: '17:45' },
  { label: '18:15 - 19:45', start: '18:15', end: '19:45' },
] as const;
