import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Save,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  AttendanceSession,
  AttendanceStatus,
  Course,
  CourseEnrollmentRosterEntry,
} from '../types/academic';
import { calculateStudentCourseAttendance } from '../utils/academicRules';

interface TeacherAttendanceViewProps {
  assignedCourses: Course[];
  selectedCourseCode: string;
  onSelectCourse: (code: string) => void;
  roster: CourseEnrollmentRosterEntry[];
  attendanceSessions: AttendanceSession[];
  onUpdateSessionRecords: (
    sessionId: string,
    records: Record<string, AttendanceStatus>,
    closeSession: boolean
  ) => void;
}

export const TeacherAttendanceView: React.FC<TeacherAttendanceViewProps> = ({
  assignedCourses,
  selectedCourseCode,
  onSelectCourse,
  roster,
  attendanceSessions,
  onUpdateSessionRecords,
}) => {
  const courseSessions = useMemo(
    () => attendanceSessions.filter((s) => s.courseCode === selectedCourseCode),
    [attendanceSessions, selectedCourseCode]
  );

  // Default to the open session if present, otherwise the most recent session
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  useEffect(() => {
    const openSession = courseSessions.find((s) => !s.closed);
    setSelectedSessionId(openSession?.id ?? courseSessions[0]?.id ?? '');
    setStatusFeedback(null);
  }, [selectedCourseCode]);

  const currentSession = useMemo(
    () =>
      courseSessions.find((s) => s.id === selectedSessionId) ??
      courseSessions[0],
    [courseSessions, selectedSessionId]
  );

  const courseRoster = useMemo(
    () => roster.filter((r) => r.courseCode === selectedCourseCode),
    [roster, selectedCourseCode]
  );

  const handleToggleStatus = (studentId: string, status: AttendanceStatus) => {
    if (!currentSession || currentSession.closed) return;
    setStatusFeedback(null);
    const nextRecords = {
      ...currentSession.records,
      [studentId]: status,
    };
    onUpdateSessionRecords(currentSession.id, nextRecords, false);
  };

  const handleSaveAndClose = (closeSession: boolean) => {
    if (!currentSession || currentSession.closed) return;
    onUpdateSessionRecords(currentSession.id, currentSession.records, closeSession);
    setStatusFeedback(
      closeSession
        ? `Asistencia registrada y sesión ${currentSession.date} cerrada definitivamente.`
        : `Asistencia parcial guardada para la sesión del ${currentSession.date}.`
    );
  };

  const presentInSession = currentSession
    ? courseRoster.filter((r) => currentSession.records[r.studentId] === 'present').length
    : 0;

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#0284C7]">
            Control de Asistencia · Mínimo reglamentario 75%
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1B365D] tracking-tight">
            Control de Asistencia
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Registra asistencia por sesión y fecha. El porcentaje acumulado se actualiza al instante.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[460px]">
          <div>
            <label
              htmlFor="attendance-course-select"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Asignatura
            </label>
            <select
              id="attendance-course-select"
              value={selectedCourseCode}
              onChange={(e) => onSelectCourse(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-medium rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
            >
              {assignedCourses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="attendance-date-select"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Fecha de clase
            </label>
            <select
              id="attendance-date-select"
              value={currentSession?.id ?? ''}
              onChange={(e) => {
                setSelectedSessionId(e.target.value);
                setStatusFeedback(null);
              }}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-medium rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
            >
              {courseSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Closed Session Lock Message */}
      {currentSession?.closed && (
        <div
          role="alert"
          data-testid="attendance-locked-banner"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm text-amber-950 flex items-start gap-3"
        >
          <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Sesión cerrada y bloqueada para modificaciones</p>
            <p className="mt-0.5">
              La asistencia de la clase del {currentSession.date} ya fue cerrada oficialmente. Selecciona una sesión abierta para registrar cambios.
            </p>
          </div>
        </div>
      )}

      {statusFeedback && (
        <div
          role="status"
          data-testid="attendance-saved-banner"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <span>{statusFeedback}</span>
        </div>
      )}

      {/* Session Quick Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-3">
        <span>
          Asistentes en esta sesión:{' '}
          <strong className="font-mono tabular-nums text-[#1B365D]">
            {presentInSession} / {courseRoster.length}
          </strong>
        </span>
        <span className="font-mono text-xs text-slate-500">
          Estado: {currentSession?.closed ? 'Cerrada' : 'Abierta'}
        </span>
      </div>

      {/* Attendance List */}
      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
        {courseRoster.map((entry) => {
          const status = currentSession?.records[entry.studentId] ?? 'present';
          const overallPct = calculateStudentCourseAttendance(
            attendanceSessions,
            selectedCourseCode,
            entry.studentId
          );
          const isLocked = Boolean(currentSession?.closed);

          return (
            <div
              key={entry.studentId}
              data-testid={`attendance-row-${entry.studentId}`}
              className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{entry.rut}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    data-testid={`attendance-pct-${entry.studentId}`}
                    className={`font-mono tabular-nums font-semibold ${
                      overallPct < 75 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    Asistencia acumulada: {overallPct}%
                  </span>
                </div>
                <p className="mt-0.5 text-sm sm:text-base font-bold text-slate-900">
                  {entry.studentName}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleToggleStatus(entry.studentId, 'present')}
                  aria-pressed={status === 'present'}
                  className={`flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    status === 'present'
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  } ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Presente</span>
                </button>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleToggleStatus(entry.studentId, 'absent')}
                  aria-pressed={status === 'absent'}
                  className={`flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    status === 'absent'
                      ? 'bg-red-700 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  } ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <UserX className="w-4 h-4" />
                  <span>Ausente</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Save / Close Session Controls */}
      {currentSession && !currentSession.closed && (
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <button
            type="button"
            onClick={() => handleSaveAndClose(false)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#1B365D] bg-white hover:bg-slate-50 text-[#1B365D] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Borrador</span>
          </button>

          <button
            type="button"
            onClick={() => handleSaveAndClose(true)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Cerrar Sesión de Asistencia</span>
          </button>
        </div>
      )}
    </div>
  );
};
