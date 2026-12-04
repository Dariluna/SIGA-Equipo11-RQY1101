export type DayOfWeek = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado';

export type UserRole = 'student' | 'teacher' | 'director';

export type StudentView =
  | 'dashboard'
  | 'enrollment'
  | 'schedule'
  | 'grades'
  | 'certificates';

export type TeacherView =
  | 'teacher-dashboard'
  | 'teacher-grades'
  | 'teacher-attendance';

export type DirectorView =
  | 'director-alerts'
  | 'director-reports';

export type AppView = StudentView | TeacherView | DirectorView;

export interface ScheduleBlock {
  day: DayOfWeek;
  startTime: string; // HH:MM e.g. "08:30"
  endTime: string;   // HH:MM e.g. "10:00"
  room: string;
}

export interface Prerequisite {
  code: string;
  name: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  professor: string;
  credits: number;
  totalSeats: number;
  availableSeats: number;
  prerequisite: Prerequisite | null;
  blocks: ScheduleBlock[];
  semesterLevel: number;
  isPreEnrolled?: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  rut: string;
  email: string;
  career: string;
  shortCareer: string;
  faculty: string;
  academicStatus: 'Regular' | 'Suspendido' | 'Egresado';
  currentPeriod: string;
  cohort: number;
  approvedCourses: string[];
}

export interface AuthSession {
  role: UserRole;
  displayName: string;
  headerSubtitle: string;
  email: string;
}

export interface ValidationResult {
  ok: boolean;
  reason?:
    | 'NO_QUOTA'
    | 'MISSING_PREREQUISITE'
    | 'ALREADY_ENROLLED'
    | 'ALREADY_SELECTED'
    | 'MAX_CREDITS_EXCEEDED'
    | 'SCHEDULE_CONFLICT';
  message?: string;
  conflictCourseName?: string;
}

export interface EnrollmentReceipt {
  folio: string;
  issuedAt: string;
  period: string;
  courses: Course[];
  totalCredits: number;
}

export interface CertificateData {
  folio: string;
  studentName: string;
  rut: string;
  career: string;
  faculty: string;
  period: string;
  issuedAt: string;
  issuedDateFormatted: string;
  verificationUrl: string;
  signatureHash: string;
  status: 'Vigente';
}

export interface GradeRecord {
  code: string;
  name: string;
  professor: string;
  credits: number;
  partialGrades: number[];
  average: number;
  attendancePercent: number;
  status: 'En curso' | 'Aprobado' | 'Reprobado';
}

export interface CourseEnrollmentRosterEntry {
  studentId: string;
  studentName: string;
  rut: string;
  email: string;
  courseCode: string;
  partialGrades: number[]; // up to 3 partials in 1.0 - 7.0
}

export type AttendanceStatus = 'present' | 'absent';

export interface AttendanceSession {
  id: string;
  courseCode: string;
  date: string; // YYYY-MM-DD
  label: string;
  closed: boolean;
  records: Record<string, AttendanceStatus>;
}

export type RiskLevel = 'critical' | 'moderate' | 'none';

export interface StudentRiskSummary {
  studentId: string;
  studentName: string;
  rut: string;
  career: string;
  overallAverage: number;
  overallAttendance: number;
  riskLevel: RiskLevel;
  riskReasons: string[];
  coursesAffected: string[];
  derivedToTutoring: boolean;
  derivedAt?: string;
}

export interface HistoricalPeriodReportRow {
  period: string;
  courseCode: string;
  courseName: string;
  enrolledCount: number;
  approvedRate: number;
  failedRate: number;
  absenceRate: number;
}
