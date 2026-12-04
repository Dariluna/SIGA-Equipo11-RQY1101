import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Search,
  UserCheck,
} from 'lucide-react';
import { RiskLevel, StudentRiskSummary } from '../types/academic';

interface DirectorAlertsViewProps {
  directorName: string;
  summaries: StudentRiskSummary[];
  onDeriveToTutoring: (studentId: string) => void;
}

type RiskFilter = 'all' | 'at-risk' | 'critical' | 'none';

export const DirectorAlertsView: React.FC<DirectorAlertsViewProps> = ({
  directorName,
  summaries,
  onDeriveToTutoring,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');

  const totalEnrolled = summaries.length;
  const careerAverage =
    totalEnrolled > 0
      ? (
          summaries.reduce((sum, s) => sum + s.overallAverage, 0) / totalEnrolled
        ).toFixed(1)
      : '—';
  const atRiskCount = summaries.filter((s) => s.riskLevel !== 'none').length;

  const filteredSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summaries.filter((s) => {
      const matchesQuery =
        !q ||
        s.studentName.toLowerCase().includes(q) ||
        s.rut.toLowerCase().includes(q) ||
        s.coursesAffected.some((c) => c.toLowerCase().includes(q));

      if (!matchesQuery) return false;
      if (riskFilter === 'at-risk') return s.riskLevel !== 'none';
      if (riskFilter === 'critical') return s.riskLevel === 'critical';
      if (riskFilter === 'none') return s.riskLevel === 'none';
      return true;
    });
  }, [summaries, searchQuery, riskFilter]);

  const renderRiskBadge = (level: RiskLevel) => {
    if (level === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold bg-red-50 text-red-800 border border-red-200 whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
          Riesgo crítico
        </span>
      );
    }
    if (level === 'moderate') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-300 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          En riesgo
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        Sin riesgo
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs sm:text-sm font-medium text-[#0284C7]">
          Dirección de Carrera · Ingeniería en Informática · {directorName}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1B365D] tracking-tight">
          Alertas Tempranas de Deserción
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitoreo automático de riesgo académico para estudiantes con promedio inferior a 4.0 o asistencia menor al 75%.
        </p>
      </div>

      {/* Career Summary Cards */}
      <section aria-label="Indicadores de carrera" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Matrícula total</p>
          <p
            data-testid="director-total-enrollment"
            className="mt-2 text-3xl font-bold text-[#1B365D] font-mono tabular-nums"
          >
            {totalEnrolled}
          </p>
          <p className="mt-1 text-xs text-slate-500">Estudiantes activos monitoreados</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Promedio general</p>
          <p
            data-testid="director-career-avg"
            className="mt-2 text-3xl font-bold text-[#1B365D] font-mono tabular-nums"
          >
            {careerAverage}
          </p>
          <p className="mt-1 text-xs text-slate-500">Escala 1.0 a 7.0 · Período 2026-2</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Estudiantes en riesgo</p>
          <p
            data-testid="director-risk-count"
            className="mt-2 text-3xl font-bold text-red-700 font-mono tabular-nums"
          >
            {atRiskCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Promedio &lt; 4.0 o asistencia &lt; 75%</p>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por estudiante, RUT o sigla..."
            aria-label="Buscar estudiante en alertas tempranas"
            className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'at-risk', label: 'En riesgo' },
              { id: 'critical', label: 'Críticos' },
              { id: 'none', label: 'Sin riesgo' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRiskFilter(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                riskFilter === tab.id
                  ? 'bg-white text-[#1B365D] shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Alerts Table */}
      <div className="hidden lg:block bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3.5 px-4">Estudiante</th>
              <th className="py-3.5 px-4">Asignaturas</th>
              <th className="py-3.5 px-4 text-right">Promedio</th>
              <th className="py-3.5 px-4 text-right">Asistencia</th>
              <th className="py-3.5 px-4">Alerta</th>
              <th className="py-3.5 px-4 text-right">Seguimiento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredSummaries.map((item) => (
              <tr
                key={item.studentId}
                data-testid={`director-alert-row-${item.studentId}`}
                className="hover:bg-slate-50/70"
              >
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-slate-900">{item.studentName}</p>
                  <p className="text-xs font-mono tabular-nums text-slate-500">{item.rut}</p>
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                  {item.coursesAffected.join(' · ')}
                </td>
                <td
                  className={`py-3.5 px-4 text-right font-mono tabular-nums font-bold ${
                    item.overallAverage < 4.0 ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {item.overallAverage.toFixed(1)}
                </td>
                <td
                  className={`py-3.5 px-4 text-right font-mono tabular-nums font-semibold ${
                    item.overallAttendance < 75 ? 'text-amber-800' : 'text-slate-700'
                  }`}
                >
                  {item.overallAttendance}%
                </td>
                <td className="py-3.5 px-4">
                  <div className="space-y-1">
                    {renderRiskBadge(item.riskLevel)}
                    {item.riskReasons.length > 0 && (
                      <p className="text-xs text-slate-600">
                        {item.riskReasons.join(' · ')}
                      </p>
                    )}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-right">
                  {item.riskLevel === 'none' ? (
                    <span className="text-xs text-slate-400">Sin acción requerida</span>
                  ) : item.derivedToTutoring ? (
                    <span
                      data-testid={`derived-status-${item.studentId}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700"
                    >
                      <UserCheck className="w-4 h-4" />
                      Derivado a tutoría
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onDeriveToTutoring(item.studentId)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Derivar a tutoría
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile & Tablet Cards (< 1024px) */}
      <div className="lg:hidden space-y-3">
        {filteredSummaries.map((item) => (
          <div
            key={item.studentId}
            className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">{item.studentName}</p>
                <p className="text-xs font-mono tabular-nums text-slate-500">
                  {item.rut} · {item.coursesAffected.join(', ')}
                </p>
              </div>
              {renderRiskBadge(item.riskLevel)}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 rounded-lg p-2.5 font-mono tabular-nums">
              <div>
                <span className="text-slate-500 font-sans">Promedio: </span>
                <strong className={item.overallAverage < 4.0 ? 'text-red-700' : 'text-slate-900'}>
                  {item.overallAverage.toFixed(1)}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 font-sans">Asistencia: </span>
                <strong className={item.overallAttendance < 75 ? 'text-amber-800' : 'text-slate-900'}>
                  {item.overallAttendance}%
                </strong>
              </div>
            </div>

            {item.riskReasons.length > 0 && (
              <p className="text-xs text-slate-600">{item.riskReasons.join(' · ')}</p>
            )}

            {item.riskLevel !== 'none' && (
              <div>
                {item.derivedToTutoring ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <UserCheck className="w-4 h-4" />
                    Derivado a tutoría ({item.derivedAt})
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => onDeriveToTutoring(item.studentId)}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#1B365D] hover:bg-[#142947] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Derivar a tutoría
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
