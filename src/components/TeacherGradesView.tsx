import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react';
import { Course, CourseEnrollmentRosterEntry } from '../types/academic';
import {
  calculateGradeAverage,
  validateGradeValue,
} from '../utils/academicRules';

interface TeacherGradesViewProps {
  assignedCourses: Course[];
  selectedCourseCode: string;
  onSelectCourse: (code: string) => void;
  roster: CourseEnrollmentRosterEntry[];
  onSaveGrades: (
    courseCode: string,
    updatedGradesByStudent: Record<string, number[]>
  ) => void;
}

export const TeacherGradesView: React.FC<TeacherGradesViewProps> = ({
  assignedCourses,
  selectedCourseCode,
  onSelectCourse,
  roster,
  onSaveGrades,
}) => {
  const courseRoster = useMemo(
    () => roster.filter((r) => r.courseCode === selectedCourseCode),
    [roster, selectedCourseCode]
  );

  // Store string drafts keyed by studentId -> [n1, n2, n3]
  const [drafts, setDrafts] = useState<Record<string, string[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const initialDrafts: Record<string, string[]> = {};
    for (const entry of courseRoster) {
      initialDrafts[entry.studentId] = [
        entry.partialGrades[0]?.toFixed(1) ?? '4.0',
        entry.partialGrades[1]?.toFixed(1) ?? '4.0',
        entry.partialGrades[2]?.toFixed(1) ?? '4.0',
      ];
    }
    setDrafts(initialDrafts);
    setErrors({});
    setFormError(null);
    setSaveMessage(null);
  }, [selectedCourseCode, courseRoster]);

  const handleGradeChange = (
    studentId: string,
    gradeIndex: number,
    value: string
  ) => {
    setSaveMessage(null);
    setFormError(null);
    setDrafts((prev) => {
      const current = prev[studentId] ?? ['4.0', '4.0', '4.0'];
      const next = [...current];
      next[gradeIndex] = value;
      return { ...prev, [studentId]: next };
    });

    const validation = validateGradeValue(value);
    const errorKey = `${studentId}-${gradeIndex}`;
    setErrors((prev) => {
      const next = { ...prev };
      if (!validation.valid && validation.error) {
        next[errorKey] = validation.error;
      } else {
        delete next[errorKey];
      }
      return next;
    });
  };

  const computeRowAverage = (studentId: string): number => {
    const row = drafts[studentId];
    if (!row) return 0;
    const nums: number[] = [];
    for (const raw of row) {
      const res = validateGradeValue(raw);
      if (!res.valid || res.value === undefined) return 0;
      nums.push(res.value);
    }
    return calculateGradeAverage(nums);
  };

  const handleSave = () => {
    const validationErrors: Record<string, string> = {};
    const parsedByStudent: Record<string, number[]> = {};

    for (const entry of courseRoster) {
      const row = drafts[entry.studentId] ?? [];
      const parsedRow: number[] = [];
      for (let i = 0; i < 3; i++) {
        const res = validateGradeValue(row[i] ?? '');
        if (!res.valid || res.value === undefined) {
          validationErrors[`${entry.studentId}-${i}`] =
            res.error || 'Nota fuera de rango (1.0 - 7.0).';
        } else {
          parsedRow.push(res.value);
        }
      }
      parsedByStudent[entry.studentId] = parsedRow;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFormError(
        'Existen calificaciones fuera del rango permitido (1.0 a 7.0). Corrige los campos marcados en rojo antes de guardar.'
      );
      setSaveMessage(null);
      return;
    }

    onSaveGrades(selectedCourseCode, parsedByStudent);
    const activeCourse = assignedCourses.find((c) => c.code === selectedCourseCode);
    setFormError(null);
    setSaveMessage(
      `Calificaciones guardadas y sincronizadas para ${activeCourse?.code ?? selectedCourseCode} (${activeCourse?.name ?? ''}).`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Course Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#0284C7]">
            Evaluación Académica · Escala Chilena 1.0 a 7.0
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1B365D] tracking-tight">
            Registro de Notas
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ingresa o modifica evaluaciones parciales. El promedio se calcula automáticamente y se sincroniza con el portal del estudiante.
          </p>
        </div>

        <div className="w-full md:w-72 shrink-0">
          <label
            htmlFor="teacher-grades-course-select"
            className="block text-xs font-semibold text-slate-600 mb-1.5"
          >
            Asignatura
          </label>
          <select
            id="teacher-grades-course-select"
            value={selectedCourseCode}
            onChange={(e) => onSelectCourse(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
          >
            {assignedCourses.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Feedback Alerts */}
      {formError && (
        <div
          role="alert"
          data-testid="teacher-grades-error"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-950 flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {saveMessage && (
        <div
          role="status"
          data-testid="teacher-grades-saved"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Desktop Editable Table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3.5 px-4">Estudiante</th>
              <th className="py-3.5 px-4">RUT</th>
              <th className="py-3.5 px-4 text-center">Nota 1</th>
              <th className="py-3.5 px-4 text-center">Nota 2</th>
              <th className="py-3.5 px-4 text-center">Nota 3</th>
              <th className="py-3.5 px-4 text-right">Promedio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {courseRoster.map((entry) => {
              const rowValues = drafts[entry.studentId] ?? ['4.0', '4.0', '4.0'];
              const avg = computeRowAverage(entry.studentId);
              return (
                <tr key={entry.studentId} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {entry.studentName}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-600">
                    {entry.rut}
                  </td>
                  {[0, 1, 2].map((idx) => {
                    const err = errors[`${entry.studentId}-${idx}`];
                    return (
                      <td key={idx} className="py-3 px-3 text-center">
                        <input
                          type="number"
                          step="0.1"
                          min="1.0"
                          max="7.0"
                          aria-label={`Nota ${idx + 1} de ${entry.studentName}`}
                          value={rowValues[idx] ?? ''}
                          onChange={(e) =>
                            handleGradeChange(entry.studentId, idx, e.target.value)
                          }
                          className={`w-20 min-h-[40px] px-2 py-1.5 text-center font-mono tabular-nums text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 ${
                            err
                              ? 'border-red-500 text-red-700 focus:ring-red-200'
                              : 'border-slate-300 text-slate-900 focus:border-[#0284C7] focus:ring-[#0284C7]/20'
                          }`}
                        />
                        {err && (
                          <p className="mt-1 text-[11px] text-red-700 font-medium">
                            1.0 - 7.0
                          </p>
                        )}
                      </td>
                    );
                  })}
                  <td
                    data-testid={`teacher-avg-${entry.studentId}`}
                    className={`py-3.5 px-4 text-right font-mono tabular-nums font-bold ${
                      avg > 0 && avg < 4.0 ? 'text-red-700' : 'text-[#1B365D]'
                    }`}
                  >
                    {avg > 0 ? avg.toFixed(1) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards (< 768px) */}
      <div className="md:hidden space-y-3">
        {courseRoster.map((entry) => {
          const rowValues = drafts[entry.studentId] ?? ['4.0', '4.0', '4.0'];
          const avg = computeRowAverage(entry.studentId);
          return (
            <div
              key={entry.studentId}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{entry.studentName}</p>
                  <p className="text-xs font-mono tabular-nums text-slate-500">{entry.rut}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500">Promedio</p>
                  <p
                    className={`text-base font-bold font-mono tabular-nums ${
                      avg > 0 && avg < 4.0 ? 'text-red-700' : 'text-[#1B365D]'
                    }`}
                  >
                    {avg > 0 ? avg.toFixed(1) : '—'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((idx) => {
                  const err = errors[`${entry.studentId}-${idx}`];
                  return (
                    <div key={idx}>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Nota {idx + 1}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1.0"
                        max="7.0"
                        aria-label={`Nota ${idx + 1} móvil de ${entry.studentName}`}
                        value={rowValues[idx] ?? ''}
                        onChange={(e) =>
                          handleGradeChange(entry.studentId, idx, e.target.value)
                        }
                        className={`w-full min-h-[42px] px-2 text-center font-mono tabular-nums text-sm rounded-lg border bg-white ${
                          err
                            ? 'border-red-500 text-red-700'
                            : 'border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Save Action */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Guardar Calificaciones</span>
        </button>
      </div>
    </div>
  );
};
