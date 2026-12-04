import React, { useMemo, useState } from 'react';
import { BarChart3, Clock, RefreshCw } from 'lucide-react';
import {
  AttendanceSession,
  Course,
  CourseEnrollmentRosterEntry,
  HistoricalPeriodReportRow,
} from '../types/academic';
import { HISTORICAL_REPORT_2026_1 } from '../data/mockAcademicData';
import { buildCurrentPeriodReportRows } from '../utils/academicRules';

interface DirectorReportsViewProps {
  directorName: string;
  catalog: Course[];
  enrolledCourses: Course[];
  roster: CourseEnrollmentRosterEntry[];
  attendanceSessions: AttendanceSession[];
}

export const DirectorReportsView: React.FC<DirectorReportsViewProps> = ({
  directorName,
  catalog,
  enrolledCourses,
  roster,
  attendanceSessions,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'2026-2' | '2026-1'>('2026-2');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('ALL');
  const [generatedAt, setGeneratedAt] = useState<string>(() =>
    new Date().toLocaleString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  const courseNamesByCode = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of [...enrolledCourses, ...catalog]) {
      map[c.code] = c.name;
    }
    return map;
  }, [catalog, enrolledCourses]);

  const currentPeriodRows = useMemo(
    () => buildCurrentPeriodReportRows(roster, attendanceSessions, courseNamesByCode),
    [roster, attendanceSessions, courseNamesByCode]
  );

  const activeRows: HistoricalPeriodReportRow[] =
    selectedPeriod === '2026-2' ? currentPeriodRows : HISTORICAL_REPORT_2026_1;

  const availableCourseOptions = useMemo(() => {
    return activeRows.map((r) => ({ code: r.courseCode, name: r.courseName }));
  }, [activeRows]);

  const filteredRows = useMemo(() => {
    if (selectedCourseFilter === 'ALL') return activeRows;
    return activeRows.filter((r) => r.courseCode === selectedCourseFilter);
  }, [activeRows, selectedCourseFilter]);

  const aggregateStats = useMemo(() => {
    if (filteredRows.length === 0) {
      return { approvedRate: 0, failedRate: 0, absenceRate: 0 };
    }
    const count = filteredRows.length;
    const approvedRate = Math.round(
      filteredRows.reduce((acc, r) => acc + r.approvedRate, 0) / count
    );
    const failedRate = 100 - approvedRate;
    const absenceRate = Math.round(
      filteredRows.reduce((acc, r) => acc + r.absenceRate, 0) / count
    );
    return { approvedRate, failedRate, absenceRate };
  }, [filteredRows]);

  const handleRefreshTimestamp = () => {
    setGeneratedAt(
      new Date().toLocaleString('es-CL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#0284C7]">
            Dirección de Carrera · Ingeniería en Informática · {directorName}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1B365D] tracking-tight">
            Reportes Académicos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Consolidado de tasas de aprobación, reprobación e inasistencia por asignatura y período académico.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div
            data-testid="report-generated-timestamp"
            className="text-xs font-mono tabular-nums text-slate-600 flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5"
          >
            <Clock className="w-4 h-4 text-[#0284C7] shrink-0" />
            <span>Generado: {generatedAt}</span>
          </div>

          <button
            type="button"
            onClick={handleRefreshTimestamp}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Actualizar reporte</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div>
          <label
            htmlFor="report-period-select"
            className="block text-xs font-semibold text-slate-600 mb-1.5"
          >
            Período académico
          </label>
          <select
            id="report-period-select"
            value={selectedPeriod}
            onChange={(e) => {
              setSelectedPeriod(e.target.value as '2026-2' | '2026-1');
              setSelectedCourseFilter('ALL');
              handleRefreshTimestamp();
            }}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
          >
            <option value="2026-2">2026-2 (Período actual en tiempo real)</option>
            <option value="2026-1">2026-1 (Histórico cerrado)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="report-course-select"
            className="block text-xs font-semibold text-slate-600 mb-1.5"
          >
            Asignatura
          </label>
          <select
            id="report-course-select"
            value={selectedCourseFilter}
            onChange={(e) => {
              setSelectedCourseFilter(e.target.value);
              handleRefreshTimestamp();
            }}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
          >
            <option value="ALL">Todas las asignaturas</option>
            {availableCourseOptions.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Aggregate KPIs */}
      <section aria-label="Tasas consolidadas" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Tasa de Aprobación</p>
          <p
            data-testid="report-approved-rate"
            className="mt-2 text-3xl font-bold text-emerald-700 font-mono tabular-nums"
          >
            {aggregateStats.approvedRate}%
          </p>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full"
              style={{ width: `${aggregateStats.approvedRate}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Tasa de Reprobación</p>
          <p
            data-testid="report-failed-rate"
            className="mt-2 text-3xl font-bold text-red-700 font-mono tabular-nums"
          >
            {aggregateStats.failedRate}%
          </p>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-red-600 rounded-full"
              style={{ width: `${aggregateStats.failedRate}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Tasa de Inasistencia</p>
          <p
            data-testid="report-absence-rate"
            className="mt-2 text-3xl font-bold text-amber-700 font-mono tabular-nums"
          >
            {aggregateStats.absenceRate}%
          </p>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full"
              style={{ width: `${aggregateStats.absenceRate}%` }}
            />
          </div>
        </div>
      </section>

      {/* Desktop Report Table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3.5 px-4">Código</th>
              <th className="py-3.5 px-4">Asignatura</th>
              <th className="py-3.5 px-4 text-right">Inscritos</th>
              <th className="py-3.5 px-4 text-right">Aprobación</th>
              <th className="py-3.5 px-4 text-right">Reprobación</th>
              <th className="py-3.5 px-4 text-right">Inasistencia</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredRows.map((row) => (
              <tr key={`${row.period}-${row.courseCode}`} className="hover:bg-slate-50/70">
                <td className="py-3.5 px-4 font-mono font-semibold text-[#1B365D]">
                  {row.courseCode}
                </td>
                <td className="py-3.5 px-4 font-semibold text-slate-900">
                  {row.courseName}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                  {row.enrolledCount}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                  {row.approvedRate}%
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-red-700">
                  {row.failedRate}%
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-amber-800">
                  {row.absenceRate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards (< 768px) */}
      <div className="md:hidden space-y-3">
        {filteredRows.map((row) => (
          <div
            key={`${row.period}-${row.courseCode}`}
            className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-[#1B365D]">{row.courseCode}</span>
              <span className="font-mono tabular-nums text-slate-500 inline-flex items-center gap-1">
                <BarChart3 className="w-3.5 h-3.5 text-[#0284C7]" />
                {row.enrolledCount} inscritos
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">{row.courseName}</p>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs font-mono tabular-nums">
              <div>
                <p className="text-[11px] font-sans text-slate-500">Aprobación</p>
                <p className="font-bold text-emerald-700">{row.approvedRate}%</p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-500">Reprobación</p>
                <p className="font-bold text-red-700">{row.failedRate}%</p>
              </div>
              <div>
                <p className="text-[11px] font-sans text-slate-500">Inasistencia</p>
                <p className="font-bold text-amber-800">{row.absenceRate}%</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
