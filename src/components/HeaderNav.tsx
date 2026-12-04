import React from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileCheck2,
  Home,
  LogOut,
} from 'lucide-react';
import { AppView, AuthSession, UserRole } from '../types/academic';
import { UpsurCrest } from './UpsurCrest';

interface HeaderNavProps {
  session: AuthSession;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

interface NavItem {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  student: [
    { id: 'dashboard', label: 'Inicio', shortLabel: 'Inicio', icon: Home },
    { id: 'enrollment', label: 'Inscripción', shortLabel: 'Inscribir', icon: BookOpen },
    { id: 'schedule', label: 'Mi Horario', shortLabel: 'Horario', icon: Calendar },
    { id: 'grades', label: 'Notas', shortLabel: 'Notas', icon: Award },
    { id: 'certificates', label: 'Certificados', shortLabel: 'Certificado', icon: FileCheck2 },
  ],
  teacher: [
    { id: 'teacher-dashboard', label: 'Inicio Docente', shortLabel: 'Inicio', icon: Home },
    { id: 'teacher-grades', label: 'Registro de Notas', shortLabel: 'Notas', icon: Award },
    { id: 'teacher-attendance', label: 'Control de Asistencia', shortLabel: 'Asistencia', icon: ClipboardCheck },
  ],
  director: [
    { id: 'director-alerts', label: 'Alertas Tempranas', shortLabel: 'Alertas', icon: AlertTriangle },
    { id: 'director-reports', label: 'Reportes Académicos', shortLabel: 'Reportes', icon: BarChart3 },
  ],
};

export const HeaderNav: React.FC<HeaderNavProps> = ({
  session,
  activeView,
  onNavigate,
  onLogout,
}) => {
  const navItems = NAV_BY_ROLE[session.role];
  const defaultHomeView = navItems[0].id;
  const mobileGridCols =
    navItems.length === 5
      ? 'grid-cols-5'
      : navItems.length === 3
      ? 'grid-cols-3'
      : 'grid-cols-2';

  return (
    <>
      {/* Top Institutional Bar */}
      <header className="no-print sticky top-0 z-30 bg-[#1B365D] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-11 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate(defaultHomeView)}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded-lg cursor-pointer"
          >
            <UpsurCrest className="w-8 h-8 shrink-0" variant="light" />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white">
              SIGA · UPSUR
            </span>
          </button>

          {/* Zone 2: Desktop concise navigation links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                    isActive
                      ? 'border-[#38BDF8] text-white font-semibold'
                      : 'border-transparent text-slate-200 hover:text-white hover:border-white/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Active user identity + Logout */}
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <span className="hidden sm:inline text-xs lg:text-sm text-sky-100 font-medium truncate max-w-[260px] lg:max-w-none">
              {session.displayName} | {session.headerSubtitle}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>

        {/* Mobile user identity strip inside compact top header */}
        <div className="sm:hidden px-4 py-1 text-[11px] leading-tight text-sky-100 truncate border-t border-white/10">
          {session.displayName} | {session.headerSubtitle}
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (< 768px) */}
      <nav
        aria-label="Navegación móvil"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div className={`grid ${mobileGridCols} h-12`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                  isActive ? 'text-[#0284C7] font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] leading-none whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
