import {
  AttendanceSession,
  AuthSession,
  CertificateData,
  Course,
  CourseEnrollmentRosterEntry,
  EnrollmentReceipt,
  HistoricalPeriodReportRow,
  RiskLevel,
  ScheduleBlock,
  StudentProfile,
  StudentRiskSummary,
  ValidationResult,
} from '../types/academic';
import {
  DEMO_DIRECTOR,
  DEMO_STUDENT,
  DEMO_TEACHER,
  MAX_ENROLLMENT_CREDITS,
} from '../data/mockAcademicData';

export interface LoginValidationResult {
  valid: boolean;
  emailError?: string;
  passwordError?: string;
}

export function validateInstitutionalEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  return /^[a-z0-9._%+-]+@upsur\.cl$/.test(trimmed);
}

export function validateLoginForm(email: string, password: string): LoginValidationResult {
  const trimmedEmail = email.trim();
  const trimmedPassword = password.trim();

  let emailError: string | undefined;
  let passwordError: string | undefined;

  if (!trimmedEmail) {
    emailError = 'Ingresa tu correo institucional (@upsur.cl).';
  } else if (!validateInstitutionalEmail(trimmedEmail)) {
    emailError = 'El correo debe pertenecer al dominio institucional @upsur.cl.';
  }

  if (!trimmedPassword) {
    passwordError = 'Ingresa tu contraseña institucional.';
  } else if (trimmedPassword.length < 4) {
    passwordError = 'La contraseña debe tener al menos 4 caracteres.';
  }

  return {
    valid: !emailError && !passwordError,
    emailError,
    passwordError,
  };
}

export function resolveSessionFromEmail(email: string): AuthSession {
  const normalized = email.trim().toLowerCase();

  if (normalized.includes('director')) {
    return {
      role: 'director',
      displayName: DEMO_DIRECTOR.name,
      headerSubtitle: DEMO_DIRECTOR.subtitle,
      email: normalized,
    };
  }

  if (normalized.includes('docente')) {
    return {
      role: 'teacher',
      displayName: DEMO_TEACHER.name,
      headerSubtitle: DEMO_TEACHER.subtitle,
      email: normalized,
    };
  }

  return {
    role: 'student',
    displayName: DEMO_STUDENT.name,
    headerSubtitle: DEMO_STUDENT.shortCareer,
    email: normalized,
  };
}

export function timeToMinutes(time: string): number {
  const [hoursStr, minutesStr] = time.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  return hours * 60 + minutes;
}

export function blocksOverlap(a: ScheduleBlock, b: ScheduleBlock): boolean {
  if (a.day !== b.day) return false;
  const aStart = timeToMinutes(a.startTime);
  const aEnd = timeToMinutes(a.endTime);
  const bStart = timeToMinutes(b.startTime);
  const bEnd = timeToMinutes(b.endTime);
  return aStart < bEnd && bStart < aEnd;
}

export function findScheduleConflict(course: Course, comparisonCourses: Course[]): Course | null {
  for (const existing of comparisonCourses) {
    if (existing.id === course.id) continue;
    for (const blockA of course.blocks) {
      for (const blockB of existing.blocks) {
        if (blocksOverlap(blockA, blockB)) {
          return existing;
        }
      }
    }
  }
  return null;
}

export function calculateCreditsProgress(
  enrolledCourses: Course[],
  selectedCourses: Course[],
  maxCredits: number = MAX_ENROLLMENT_CREDITS
): {
  enrolledCredits: number;
  selectedCredits: number;
  totalCredits: number;
  maxCredits: number;
  percent: number;
} {
  const enrolledCredits = enrolledCourses.reduce((sum, c) => sum + c.credits, 0);
  const selectedCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0);
  const totalCredits = enrolledCredits + selectedCredits;
  const percent = Math.min(100, Math.round((totalCredits / maxCredits) * 100));

  return {
    enrolledCredits,
    selectedCredits,
    totalCredits,
    maxCredits,
    percent,
  };
}

export function canSelectCourse(
  course: Course,
  selectedCourses: Course[],
  enrolledCourses: Course[],
  approvedCourses: string[]
): ValidationResult {
  if (enrolledCourses.some((c) => c.id === course.id)) {
    return {
      ok: false,
      reason: 'ALREADY_ENROLLED',
      message: `${course.name} (${course.code}) ya se encuentra inscrita en tu carga académica.`,
    };
  }

  if (selectedCourses.some((c) => c.id === course.id)) {
    return {
      ok: false,
      reason: 'ALREADY_SELECTED',
      message: `${course.name} ya está en tu selección actual.`,
    };
  }

  if (course.availableSeats <= 0) {
    return {
      ok: false,
      reason: 'NO_QUOTA',
      message: `La asignatura ${course.name} no cuenta con cupos disponibles (0/${course.totalSeats}).`,
    };
  }

  if (course.prerequisite && !approvedCourses.includes(course.prerequisite.code)) {
    return {
      ok: false,
      reason: 'MISSING_PREREQUISITE',
      message: `Prerrequisito pendiente: debes aprobar ${course.prerequisite.code} (${course.prerequisite.name}) antes de inscribir ${course.name}.`,
    };
  }

  const conflictCourse = findScheduleConflict(course, [...enrolledCourses, ...selectedCourses]);
  if (conflictCourse) {
    return {
      ok: false,
      reason: 'SCHEDULE_CONFLICT',
      conflictCourseName: conflictCourse.name,
      message: `Tope horario detectado con ${conflictCourse.name}`,
    };
  }

  const { totalCredits, maxCredits } = calculateCreditsProgress(enrolledCourses, selectedCourses);
  if (totalCredits + course.credits > maxCredits) {
    return {
      ok: false,
      reason: 'MAX_CREDITS_EXCEEDED',
      message: `Al agregar ${course.name} (${course.credits} cr.) superarías el máximo permitido de ${maxCredits} créditos semestrales.`,
    };
  }

  return { ok: true };
}

export function generateRandomDigits(length: number): string {
  let digits = '';
  for (let i = 0; i < length; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return digits;
}

export function confirmEnrollment(
  catalog: Course[],
  selectedCourses: Course[],
  enrolledCourses: Course[],
  period: string
): {
  updatedCatalog: Course[];
  updatedEnrolled: Course[];
  receipt: EnrollmentReceipt;
} {
  const selectedIds = new Set(selectedCourses.map((c) => c.id));

  const updatedCatalog = catalog.map((course) => {
    if (!selectedIds.has(course.id)) return course;
    return {
      ...course,
      availableSeats: Math.max(0, course.availableSeats - 1),
    };
  });

  const newlyEnrolled = updatedCatalog.filter((course) => selectedIds.has(course.id));
  const updatedEnrolled = [...enrolledCourses, ...newlyEnrolled];
  const totalCredits = newlyEnrolled.reduce((sum, c) => sum + c.credits, 0);

  const folio = `INS-2026-${generateRandomDigits(5)}`;
  const issuedAt = new Date().toLocaleString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    updatedCatalog,
    updatedEnrolled,
    receipt: {
      folio,
      issuedAt,
      period,
      courses: newlyEnrolled,
      totalCredits,
    },
  };
}

export function buildCertificateData(student: StudentProfile): CertificateData {
  const randomSuffix = generateRandomDigits(5);
  const folio = `SIGA-2026-${randomSuffix}`;
  const now = new Date();
  const issuedDateFormatted = now.toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const issuedAt = now.toLocaleString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const hashPartA = generateRandomDigits(6);
  const hashPartB = Math.random().toString(36).substring(2, 8).toUpperCase();

  return {
    folio,
    studentName: student.name,
    rut: student.rut,
    career: student.career,
    faculty: student.faculty,
    period: student.currentPeriod,
    issuedAt,
    issuedDateFormatted,
    verificationUrl: `https://siga.upsur.cl/verificar/${folio}`,
    signatureHash: `UPSUR-${hashPartA}-${hashPartB}`,
    status: 'Vigente',
  };
}

export function formatScheduleBlocks(blocks: ScheduleBlock[]): string {
  return blocks
    .map((b) => `${b.day.slice(0, 3)} ${b.startTime}-${b.endTime}`)
    .join(' · ');
}

export function validateGradeValue(raw: string): { valid: boolean; value?: number; error?: string } {
  const normalized = raw.replace(',', '.').trim();
  if (!normalized) {
    return { valid: false, error: 'Ingresa una nota entre 1.0 y 7.0.' };
  }
  const num = Number(normalized);
  if (Number.isNaN(num)) {
    return { valid: false, error: 'Formato numérico inválido.' };
  }
  if (num < 1.0 || num > 7.0) {
    return { valid: false, error: 'La nota debe estar entre 1.0 y 7.0.' };
  }
  return { valid: true, value: Math.round(num * 10) / 10 };
}

export function calculateGradeAverage(grades: number[]): number {
  if (grades.length === 0) return 0;
  const sum = grades.reduce((acc, g) => acc + g, 0);
  return Math.round((sum / grades.length) * 10) / 10;
}

export function calculateStudentCourseAttendance(
  sessions: AttendanceSession[],
  courseCode: string,
  studentId: string
): number {
  const courseSessions = sessions.filter(
    (s) => s.courseCode === courseCode && s.records[studentId] !== undefined
  );
  if (courseSessions.length === 0) return 100;
  const presentCount = courseSessions.filter(
    (s) => s.records[studentId] === 'present'
  ).length;
  return Math.round((presentCount / courseSessions.length) * 100);
}

export function calculateStudentOverallAttendance(
  sessions: AttendanceSession[],
  studentId: string
): number {
  const studentSessions = sessions.filter((s) => s.records[studentId] !== undefined);
  if (studentSessions.length === 0) return 100;
  const presentCount = studentSessions.filter(
    (s) => s.records[studentId] === 'present'
  ).length;
  return Math.round((presentCount / studentSessions.length) * 100);
}

export function evaluateStudentRisk(
  average: number,
  attendancePercent: number
): { riskLevel: RiskLevel; reasons: string[] } {
  const reasons: string[] = [];
  const lowAverage = average > 0 && average < 4.0;
  const lowAttendance = attendancePercent < 75;

  if (lowAverage) {
    reasons.push(`Promedio bajo 4.0 (${average.toFixed(1)})`);
  }
  if (lowAttendance) {
    reasons.push(`Asistencia bajo 75% (${attendancePercent}%)`);
  }

  if (!lowAverage && !lowAttendance) {
    return { riskLevel: 'none', reasons: [] };
  }

  if ((lowAverage && lowAttendance) || average < 3.5 || attendancePercent < 60) {
    return { riskLevel: 'critical', reasons };
  }

  return { riskLevel: 'moderate', reasons };
}

export function buildDirectorRiskSummaries(
  roster: CourseEnrollmentRosterEntry[],
  sessions: AttendanceSession[],
  derivedMap: Record<string, string>
): StudentRiskSummary[] {
  const grouped = new Map<
    string,
    {
      studentId: string;
      studentName: string;
      rut: string;
      averages: number[];
      coursesAffected: string[];
    }
  >();

  for (const entry of roster) {
    const avg = calculateGradeAverage(entry.partialGrades);
    const existing = grouped.get(entry.studentId);
    if (!existing) {
      grouped.set(entry.studentId, {
        studentId: entry.studentId,
        studentName: entry.studentName,
        rut: entry.rut,
        averages: avg > 0 ? [avg] : [],
        coursesAffected: [entry.courseCode],
      });
    } else {
      if (avg > 0) existing.averages.push(avg);
      if (!existing.coursesAffected.includes(entry.courseCode)) {
        existing.coursesAffected.push(entry.courseCode);
      }
    }
  }

  const summaries: StudentRiskSummary[] = [];
  for (const item of grouped.values()) {
    const overallAverage =
      item.averages.length > 0
        ? Math.round(
            (item.averages.reduce((a, b) => a + b, 0) / item.averages.length) * 10
          ) / 10
        : 0;
    const overallAttendance = calculateStudentOverallAttendance(
      sessions,
      item.studentId
    );
    const { riskLevel, reasons } = evaluateStudentRisk(
      overallAverage,
      overallAttendance
    );

    summaries.push({
      studentId: item.studentId,
      studentName: item.studentName,
      rut: item.rut,
      career: 'Ingeniería en Informática',
      overallAverage,
      overallAttendance,
      riskLevel,
      riskReasons: reasons,
      coursesAffected: item.coursesAffected,
      derivedToTutoring: Boolean(derivedMap[item.studentId]),
      derivedAt: derivedMap[item.studentId],
    });
  }

  const order: Record<RiskLevel, number> = {
    critical: 0,
    moderate: 1,
    none: 2,
  };

  return summaries.sort((a, b) => order[a.riskLevel] - order[b.riskLevel]);
}

export function buildCurrentPeriodReportRows(
  roster: CourseEnrollmentRosterEntry[],
  sessions: AttendanceSession[],
  courseNamesByCode: Record<string, string>
): HistoricalPeriodReportRow[] {
  const byCourse = new Map<string, CourseEnrollmentRosterEntry[]>();
  for (const entry of roster) {
    const list = byCourse.get(entry.courseCode) ?? [];
    list.push(entry);
    byCourse.set(entry.courseCode, list);
  }

  const rows: HistoricalPeriodReportRow[] = [];
  for (const [courseCode, entries] of byCourse.entries()) {
    const total = entries.length;
    if (total === 0) continue;

    let approved = 0;
    let attendanceSum = 0;

    for (const entry of entries) {
      const avg = calculateGradeAverage(entry.partialGrades);
      const att = calculateStudentCourseAttendance(sessions, courseCode, entry.studentId);
      attendanceSum += att;
      if (avg >= 4.0 && att >= 75) {
        approved += 1;
      }
    }

    const approvedRate = Math.round((approved / total) * 100);
    const failedRate = 100 - approvedRate;
    const avgAttendance = Math.round(attendanceSum / total);
    const absenceRate = Math.max(0, 100 - avgAttendance);

    rows.push({
      period: '2026-2',
      courseCode,
      courseName: courseNamesByCode[courseCode] || courseCode,
      enrolledCount: total,
      approvedRate,
      failedRate,
      absenceRate,
    });
  }

  return rows.sort((a, b) => a.courseCode.localeCompare(b.courseCode));
}
