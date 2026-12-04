import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCertificateData,
  buildCurrentPeriodReportRows,
  buildDirectorRiskSummaries,
  calculateCreditsProgress,
  calculateGradeAverage,
  calculateStudentCourseAttendance,
  canSelectCourse,
  confirmEnrollment,
  evaluateStudentRisk,
  resolveSessionFromEmail,
  validateGradeValue,
  validateInstitutionalEmail,
  validateLoginForm,
} from './academicRules';
import {
  DEMO_STUDENT,
  INITIAL_ATTENDANCE_SESSIONS,
  INITIAL_COURSE_CATALOG,
  INITIAL_ENROLLED_COURSES,
  INITIAL_ROSTER_RECORDS,
} from '../data/mockAcademicData';

test('validateInstitutionalEmail accepts @upsur.cl and rejects external domains', () => {
  assert.equal(validateInstitutionalEmail('darien.carrasco@upsur.cl'), true);
  assert.equal(validateInstitutionalEmail('  DARIEN@UPSUR.CL '), true);
  assert.equal(validateInstitutionalEmail('darien@gmail.com'), false);
  assert.equal(validateInstitutionalEmail(''), false);
});

test('validateLoginForm catches empty and invalid credentials', () => {
  const emptyRes = validateLoginForm('', '');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.emailError);
  assert.ok(emptyRes.passwordError);

  const invalidDomain = validateLoginForm('usuario@duocuc.cl', 'clave123');
  assert.equal(invalidDomain.valid, false);
  assert.ok(invalidDomain.emailError?.includes('@upsur.cl'));

  const valid = validateLoginForm('darien.carrasco@upsur.cl', 'upsur2026');
  assert.equal(valid.valid, true);
});

test('resolveSessionFromEmail detects teacher, director, and student roles from @upsur.cl emails', () => {
  const teacher = resolveSessionFromEmail('rodrigo.docente@upsur.cl');
  assert.equal(teacher.role, 'teacher');
  assert.equal(teacher.displayName, 'Dr. Rodrigo Villalobos');

  const director = resolveSessionFromEmail('carolina.director@upsur.cl');
  assert.equal(director.role, 'director');
  assert.equal(director.displayName, 'Mg. Carolina Valdivia');

  const student = resolveSessionFromEmail('darien.carrasco@upsur.cl');
  assert.equal(student.role, 'student');
  assert.equal(student.displayName, 'Darien Carrasco');
});

test('calculateCreditsProgress tracks enrolled + selected credits against 30 max', () => {
  const reqCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-301')!;
  const initial = calculateCreditsProgress(INITIAL_ENROLLED_COURSES, []);
  assert.equal(initial.enrolledCredits, 5);
  assert.equal(initial.totalCredits, 5);
  assert.equal(initial.maxCredits, 30);

  const withSelection = calculateCreditsProgress(INITIAL_ENROLLED_COURSES, [reqCourse]);
  assert.equal(withSelection.selectedCredits, 5);
  assert.equal(withSelection.totalCredits, 10);
  assert.equal(withSelection.percent, 33);
});

test('canSelectCourse blocks courses with 0 available seats', () => {
  const securityCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-401');
  assert.ok(securityCourse);

  const res = canSelectCourse(
    securityCourse,
    [],
    INITIAL_ENROLLED_COURSES,
    DEMO_STUDENT.approvedCourses
  );
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'NO_QUOTA');
});

test('canSelectCourse blocks courses with unapproved prerequisites', () => {
  const aiCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-405');
  assert.ok(aiCourse);

  const res = canSelectCourse(
    aiCourse,
    [],
    INITIAL_ENROLLED_COURSES,
    DEMO_STUDENT.approvedCourses
  );
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'MISSING_PREREQUISITE');
  assert.ok(res.message?.includes('MAT-302'));
});

test('canSelectCourse detects schedule conflict against already enrolled and selected courses', () => {
  const cloudCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-315')!;
  const resEnrolled = canSelectCourse(
    cloudCourse,
    [],
    INITIAL_ENROLLED_COURSES,
    DEMO_STUDENT.approvedCourses
  );
  assert.equal(resEnrolled.ok, false);
  assert.equal(resEnrolled.reason, 'SCHEDULE_CONFLICT');
  assert.equal(resEnrolled.message, 'Tope horario detectado con Sistemas Operativos');

  const reqCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-301')!;
  const archCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-304')!;
  const resSelected = canSelectCourse(
    archCourse,
    [reqCourse],
    INITIAL_ENROLLED_COURSES,
    DEMO_STUDENT.approvedCourses
  );
  assert.equal(resSelected.ok, false);
  assert.equal(resSelected.reason, 'SCHEDULE_CONFLICT');
  assert.equal(resSelected.message, 'Tope horario detectado con Ingeniería de Requisitos');
});

test('confirmEnrollment decrements availableSeats by 1 and generates receipt folio', () => {
  const reqCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-301')!;
  const dbCourse = INITIAL_COURSE_CATALOG.find((c) => c.code === 'INF-306')!;

  const result = confirmEnrollment(
    INITIAL_COURSE_CATALOG,
    [reqCourse, dbCourse],
    INITIAL_ENROLLED_COURSES,
    '2026-2'
  );

  const updatedReq = result.updatedCatalog.find((c) => c.code === 'INF-301')!;
  assert.equal(updatedReq.availableSeats, reqCourse.availableSeats - 1);
  assert.equal(result.updatedEnrolled.length, INITIAL_ENROLLED_COURSES.length + 2);
  assert.match(result.receipt.folio, /^INS-2026-\d{5}$/);
});

test('buildCertificateData produces valid Vigente SIGA folio and verification URL', () => {
  const cert = buildCertificateData(DEMO_STUDENT);
  assert.match(cert.folio, /^SIGA-2026-\d{5}$/);
  assert.equal(cert.status, 'Vigente');
  assert.equal(cert.verificationUrl, `https://siga.upsur.cl/verificar/${cert.folio}`);
});

test('validateGradeValue enforces 1.0 to 7.0 scale and calculateGradeAverage rounds to 1 decimal', () => {
  assert.equal(validateGradeValue('0.9').valid, false);
  assert.equal(validateGradeValue('7.1').valid, false);
  assert.equal(validateGradeValue('abc').valid, false);

  const valid = validateGradeValue('6,3');
  assert.equal(valid.valid, true);
  assert.equal(valid.value, 6.3);

  assert.equal(calculateGradeAverage([6.1, 5.8, 6.1]), 6.0);
});

test('evaluateStudentRisk and buildDirectorRiskSummaries flag students below 4.0 avg or 75% attendance', () => {
  assert.equal(evaluateStudentRisk(6.0, 95).riskLevel, 'none');
  assert.equal(evaluateStudentRisk(3.8, 80).riskLevel, 'moderate');
  assert.equal(evaluateStudentRisk(5.0, 70).riskLevel, 'moderate');
  assert.equal(evaluateStudentRisk(3.4, 50).riskLevel, 'critical');

  const summaries = buildDirectorRiskSummaries(
    INITIAL_ROSTER_RECORDS,
    INITIAL_ATTENDANCE_SESSIONS,
    {}
  );
  const darien = summaries.find((s) => s.studentId === 'est-darien');
  const matias = summaries.find((s) => s.studentId === 'est-matias');
  assert.ok(darien && matias);
  assert.equal(darien.riskLevel, 'none');
  assert.equal(matias.riskLevel, 'critical');
});

test('calculateStudentCourseAttendance and buildCurrentPeriodReportRows compute rates accurately', () => {
  const darienAtt = calculateStudentCourseAttendance(
    INITIAL_ATTENDANCE_SESSIONS,
    'INF-210',
    'est-darien'
  );
  assert.equal(darienAtt, 100);

  const reportRows = buildCurrentPeriodReportRows(
    INITIAL_ROSTER_RECORDS,
    INITIAL_ATTENDANCE_SESSIONS,
    { 'INF-210': 'Sistemas Operativos', 'INF-304': 'Arquitectura de Software' }
  );
  const inf210 = reportRows.find((r) => r.courseCode === 'INF-210');
  assert.ok(inf210);
  assert.equal(inf210.enrolledCount, 5);
  assert.equal(inf210.approvedRate + inf210.failedRate, 100);
});
