import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Users,
} from 'lucide-react';
import {
  AttendanceSession,
  Course,
  CourseEnrollmentRosterEntry,
  TeacherView,
} from '../types/academic';
import {
  calculateGradeAverage,
  calculateStudentCourseAttendance,
  formatScheduleBlocks,
} from '../utils/academicRules';

interface TeacherDashboardViewProps {
  teacherName: string;
  assignedCourses: Course[];
  roster: CourseEnrollmentRosterEntry[];
  attendanceSessions: AttendanceSession[];
  onNavigate: (view: TeacherView, courseCode?: string) => void;
}

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({
  teacherName,
  assignedCourses,
  roster,
  attendanceSessions,
  onNavigate,
}) => {
  const totalUniqueStudents = new Set(
    roster
      .filter((r) => assignedCourses.some((c) => c.code === r.courseCode))
      .map((r) => r.studentId)
  ).size;

  const openSessionsCount = attendanceSessions.filter(
    (s) => !s.closed && assignedCourses.some((c) => c.code === s.courseCode)
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#0284C7]">
            Portal Docente · Ingeniería en Informática · Período 2026-2
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1B365D] tracking-tight [text-wrap:balance]">
            Bienvenido, {teacherName}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Gestiona el registro de calificaciones parciales y el control de asistencia de tus asignaturas asignadas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('teacher-grades', assignedCourses[0]?.code)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Ir a Registro de Notas</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Summary KPIs */}
      <section aria-label="Resumen docente" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Asignaturas a cargo</p>
          <p className="mt-2 text-3xl font-bold text-[#1B365D] font-mono tabular-nums">
            {assignedCourses.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Período 2026-2</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Estudiantes en nómina</p>
          <p className="mt-2 text-3xl font-bold text-[#1B365D] font-mono tabular-nums">
            {totalUniqueStudents}
          </p>
          <p className="mt-1 text-xs text-slate-500">Alumnos activos inscritos</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Sesiones de asistencia abiertas</p>
          <p className="mt-2 text-3xl font-bold text-[#0284C7] font-mono tabular-nums">
            {openSessionsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Pendientes de cierre hoy</p>
        </div>
      </section>

      {/* Assigned Courses Cards */}
      <section aria-label="Asignaturas a cargo">
        <h2 className="text-lg font-bold text-[#1B365D] mb-4">
          Mis Asignaturas Asignadas
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {assignedCourses.map((course) => {
            const courseRoster = roster.filter((r) => r.courseCode === course.code);
            const enrolledCount = courseRoster.length;
            const courseAvg =
              enrolledCount > 0
                ? (
                    courseRoster.reduce(
                      (sum, r) => sum + calculateGradeAverage(r.partialGrades),
                      0
                    ) / enrolledCount
                  ).toFixed(1)
                : '—';
            const avgAttendance =
              enrolledCount > 0
                ? Math.round(
                    courseRoster.reduce(
                      (sum, r) =>
                        sum +
                        calculateStudentCourseAttendance(
                          attendanceSessions,
                          course.code,
                          r.studentId
                        ),
                      0
                    ) / enrolledCount
                  )
                : 100;

            return (
              <article
                key={course.code}
                data-testid={`teacher-course-card-${course.code}`}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-[#1B365D]">
                      {course.code} · {course.credits} créditos
                    </span>
                    <span className="font-mono tabular-nums">
                      Semestre {course.semesterLevel}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg sm:text-xl font-bold text-slate-900">
                    {course.name}
                  </h3>

                  <div className="mt-3 space-y-1.5 text-xs sm:text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#0284C7] shrink-0" />
                      <span className="font-mono tabular-nums">
                        {formatScheduleBlocks(course.blocks)}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        Salas: {course.blocks.map((b) => b.room).join(' · ')}
                      </span>
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-[11px] text-slate-500">Alumnos inscritos</p>
                      <p
                        data-testid={`teacher-enrolled-count-${course.code}`}
                        className="mt-0.5 text-lg font-bold text-[#1B365D] font-mono tabular-nums inline-flex items-center gap-1"
                      >
                        <Users className="w-4 h-4 text-[#0284C7]" />
                        {enrolledCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Promedio curso</p>
                      <p className="mt-0.5 text-lg font-bold text-slate-900 font-mono tabular-nums">
                        {courseAvg}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Asistencia prom.</p>
                      <p className="mt-0.5 text-lg font-bold text-slate-900 font-mono tabular-nums">
                        {avgAttendance}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('teacher-grades', course.code)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>Registro de Notas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('teacher-attendance', course.code)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#0284C7] bg-[#0284C7]/5 hover:bg-[#0284C7]/12 text-[#1B365D] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4 text-[#0284C7]" />
                    <span>Control de Asistencia</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
