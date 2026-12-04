import { useEffect, useMemo, useState } from 'react';
import {
  DEMO_STUDENT,
  DEMO_TEACHER,
  INITIAL_ATTENDANCE_SESSIONS,
  INITIAL_COURSE_CATALOG,
  INITIAL_ENROLLED_COURSES,
  INITIAL_GRADES_SUMMARY,
  INITIAL_ROSTER_RECORDS,
} from './data/mockAcademicData';
import {
  AppView,
  AttendanceSession,
  AttendanceStatus,
  AuthSession,
  CertificateData,
  Course,
  CourseEnrollmentRosterEntry,
  EnrollmentReceipt,
  StudentProfile,
  TeacherView,
} from './types/academic';
import {
  buildDirectorRiskSummaries,
  confirmEnrollment,
  resolveSessionFromEmail,
} from './utils/academicRules';
import { LoginView } from './components/LoginView';
import { HeaderNav } from './components/HeaderNav';
import { DashboardView } from './components/DashboardView';
import { EnrollmentView } from './components/EnrollmentView';
import { ScheduleView } from './components/ScheduleView';
import { GradesView } from './components/GradesView';
import { CertificateView } from './components/CertificateView';
import { TeacherDashboardView } from './components/TeacherDashboardView';
import { TeacherGradesView } from './components/TeacherGradesView';
import { TeacherAttendanceView } from './components/TeacherAttendanceView';
import { DirectorAlertsView } from './components/DirectorAlertsView';
import { DirectorReportsView } from './components/DirectorReportsView';

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return resolveSessionFromEmail(DEMO_STUDENT.email);
      }
    }
    return null;
  });

  const [student, setStudent] = useState<StudentProfile>(DEMO_STUDENT);
  const [activeView, setActiveView] = useState<AppView>('dashboard');

  // Shared Academic State across Student, Teacher, and Career Director
  const [catalog, setCatalog] = useState<Course[]>(INITIAL_COURSE_CATALOG);
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>(INITIAL_ENROLLED_COURSES);
  const [selectedCourses, setSelectedCourses] = useState<Course[]>([]);
  const [lastReceipt, setLastReceipt] = useState<EnrollmentReceipt | null>(null);

  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [certificateHistory, setCertificateHistory] = useState<CertificateData[]>([]);

  const [roster, setRoster] = useState<CourseEnrollmentRosterEntry[]>(INITIAL_ROSTER_RECORDS);
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>(
    INITIAL_ATTENDANCE_SESSIONS
  );
  const [teacherSelectedCourseCode, setTeacherSelectedCourseCode] = useState<string>(
    DEMO_TEACHER.assignedCourseCodes[0]
  );
  const [derivedToTutoringMap, setDerivedToTutoringMap] = useState<Record<string, string>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView, session]);

  const teacherAssignedCourses = useMemo(() => {
    const allCourses = [...enrolledCourses, ...catalog];
    return DEMO_TEACHER.assignedCourseCodes
      .map((code) => allCourses.find((c) => c.code === code))
      .filter((c): c is Course => Boolean(c));
  }, [catalog, enrolledCourses]);

  const directorRiskSummaries = useMemo(
    () => buildDirectorRiskSummaries(roster, attendanceSessions, derivedToTutoringMap),
    [roster, attendanceSessions, derivedToTutoringMap]
  );

  const handleLoginSuccess = (email: string) => {
    const resolved = resolveSessionFromEmail(email);
    setSession(resolved);

    if (resolved.role === 'student') {
      setStudent((prev) => ({ ...prev, email: resolved.email }));
      setActiveView('dashboard');
    } else if (resolved.role === 'teacher') {
      setActiveView('teacher-dashboard');
    } else {
      setActiveView('director-alerts');
    }
  };

  const handleLogout = () => {
    setSession(null);
    setActiveView('dashboard');
    setSelectedCourses([]);
  };

  const handleAddCourse = (course: Course) => {
    setSelectedCourses((prev) => [...prev, course]);
  };

  const handleRemoveSelected = (courseId: string) => {
    setSelectedCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  const handleConfirmEnrollment = () => {
    if (selectedCourses.length === 0) return;
    const { updatedCatalog, updatedEnrolled, receipt } = confirmEnrollment(
      catalog,
      selectedCourses,
      enrolledCourses,
      student.currentPeriod
    );
    setCatalog(updatedCatalog);
    setEnrolledCourses(updatedEnrolled);
    setSelectedCourses([]);
    setLastReceipt(receipt);

    // Sync newly enrolled courses into shared roster & open attendance sessions
    setRoster((prev) => {
      const next = [...prev];
      for (const course of receipt.courses) {
        const exists = next.some(
          (r) => r.courseCode === course.code && r.studentId === student.id
        );
        if (!exists) {
          next.unshift({
            studentId: student.id,
            studentName: student.name,
            rut: student.rut,
            email: student.email,
            courseCode: course.code,
            partialGrades: [5.5, 5.5, 5.5],
          });
        }
      }
      return next;
    });

    setAttendanceSessions((prev) =>
      prev.map((sess) => {
        const enrolledInCourse = receipt.courses.some((c) => c.code === sess.courseCode);
        if (!enrolledInCourse || sess.records[student.id] !== undefined) return sess;
        return {
          ...sess,
          records: { ...sess.records, [student.id]: 'present' },
        };
      })
    );
  };

  const handleEmitCertificate = (cert: CertificateData) => {
    setCertificate(cert);
    setCertificateHistory((prev) => [cert, ...prev]);
  };

  const handleSelectHistoricalCertificate = (cert: CertificateData) => {
    setCertificate(cert);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTeacherNavigate = (view: TeacherView, courseCode?: string) => {
    if (courseCode) {
      setTeacherSelectedCourseCode(courseCode);
    }
    setActiveView(view);
  };

  const handleSaveTeacherGrades = (
    courseCode: string,
    updatedGradesByStudent: Record<string, number[]>
  ) => {
    setRoster((prev) =>
      prev.map((entry) => {
        if (entry.courseCode !== courseCode) return entry;
        const nextGrades = updatedGradesByStudent[entry.studentId];
        if (!nextGrades) return entry;
        return {
          ...entry,
          partialGrades: nextGrades,
        };
      })
    );
  };

  const handleUpdateAttendanceSession = (
    sessionId: string,
    records: Record<string, AttendanceStatus>,
    closeSession: boolean
  ) => {
    setAttendanceSessions((prev) =>
      prev.map((sess) => {
        if (sess.id !== sessionId) return sess;
        return {
          ...sess,
          records,
          closed: closeSession ? true : sess.closed,
        };
      })
    );
  };

  const handleDeriveToTutoring = (studentId: string) => {
    const timestamp = new Date().toLocaleDateString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    setDerivedToTutoringMap((prev) => ({
      ...prev,
      [studentId]: timestamp,
    }));
  };

  if (!session) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <HeaderNav
        session={session}
        activeView={activeView}
        onNavigate={setActiveView}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {/* Student Portal Views */}
        {session.role === 'student' && activeView === 'dashboard' && (
          <DashboardView
            student={student}
            enrolledCourses={enrolledCourses}
            catalogCount={catalog.length}
            grades={INITIAL_GRADES_SUMMARY}
            onNavigate={setActiveView}
          />
        )}

        {session.role === 'student' && activeView === 'enrollment' && (
          <EnrollmentView
            student={student}
            catalog={catalog}
            enrolledCourses={enrolledCourses}
            selectedCourses={selectedCourses}
            lastReceipt={lastReceipt}
            onAddCourse={handleAddCourse}
            onRemoveSelected={handleRemoveSelected}
            onConfirmEnrollment={handleConfirmEnrollment}
            onNavigate={setActiveView}
          />
        )}

        {session.role === 'student' && activeView === 'schedule' && (
          <ScheduleView
            student={student}
            enrolledCourses={enrolledCourses}
            onNavigate={setActiveView}
          />
        )}

        {session.role === 'student' && activeView === 'grades' && (
          <GradesView
            student={student}
            historicalGrades={INITIAL_GRADES_SUMMARY}
            enrolledCourses={enrolledCourses}
            roster={roster}
            attendanceSessions={attendanceSessions}
          />
        )}

        {session.role === 'student' && activeView === 'certificates' && (
          <CertificateView
            student={student}
            enrolledCourses={enrolledCourses}
            certificate={certificate}
            certificateHistory={certificateHistory}
            onEmitCertificate={handleEmitCertificate}
            onSelectHistoricalCertificate={handleSelectHistoricalCertificate}
          />
        )}

        {/* Teacher Portal Views */}
        {session.role === 'teacher' && activeView === 'teacher-dashboard' && (
          <TeacherDashboardView
            teacherName={session.displayName}
            assignedCourses={teacherAssignedCourses}
            roster={roster}
            attendanceSessions={attendanceSessions}
            onNavigate={handleTeacherNavigate}
          />
        )}

        {session.role === 'teacher' && activeView === 'teacher-grades' && (
          <TeacherGradesView
            assignedCourses={teacherAssignedCourses}
            selectedCourseCode={teacherSelectedCourseCode}
            onSelectCourse={setTeacherSelectedCourseCode}
            roster={roster}
            onSaveGrades={handleSaveTeacherGrades}
          />
        )}

        {session.role === 'teacher' && activeView === 'teacher-attendance' && (
          <TeacherAttendanceView
            assignedCourses={teacherAssignedCourses}
            selectedCourseCode={teacherSelectedCourseCode}
            onSelectCourse={setTeacherSelectedCourseCode}
            roster={roster}
            attendanceSessions={attendanceSessions}
            onUpdateSessionRecords={handleUpdateAttendanceSession}
          />
        )}

        {/* Career Director Portal Views */}
        {session.role === 'director' && activeView === 'director-alerts' && (
          <DirectorAlertsView
            directorName={session.displayName}
            summaries={directorRiskSummaries}
            onDeriveToTutoring={handleDeriveToTutoring}
          />
        )}

        {session.role === 'director' && activeView === 'director-reports' && (
          <DirectorReportsView
            directorName={session.displayName}
            catalog={catalog}
            enrolledCourses={enrolledCourses}
            roster={roster}
            attendanceSessions={attendanceSessions}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-4 px-4 sm:px-6 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-500">
          <span>
            SIGA · Sistema Integrado de Gestión Académica — Universidad Politécnica del Sur
          </span>
          <span>Período Académico {student.currentPeriod}</span>
        </div>
      </footer>
    </div>
  );
}
