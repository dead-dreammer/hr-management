import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { restoreSession } from './store/slices/authSlice';

import Layout from './components/layout/Layout';
import LoginPage from './pages/auth/LoginPage';
import Dashboard from './pages/dashboard/Dashboard';
import EmployeesPage from './pages/employees/EmployeesPage';
import EmployeeDetail from './pages/employees/EmployeeDetail';
import LeavePage from './pages/leave/LeavePage';
import LeaveCalendarPage from './pages/leave/LeaveCalendarPage';
import LeavePoliciesPage from './pages/leave/LeavePoliciesPage';
import PayrollPage from './pages/payroll/PayrollPage';
import BenefitsPage from './pages/benefits/BenefitsPage';
import PerformancePage from './pages/performance/PerformancePage';
import CompliancePage from './pages/compliance/CompliancePage';
import OnboardingPage from './pages/onboarding/OnboardingPage';
import DocumentsPage from './pages/documents/DocumentsPage';
import TimeTrackingPage from './pages/timetracking/TimeTrackingPage';
import AnnouncementsPage from './pages/announcements/AnnouncementsPage';
import RecruitmentPage from './pages/recruitment/RecruitmentPage';
import SkillsPage from './pages/skills/SkillsPage';
import SuccessionPage from './pages/succession/SuccessionPage';
import LearningPage from './pages/learning/LearningPage';
import WorkforcePage from './pages/workforce/WorkforcePage';
import BenchmarkingPage from './pages/benchmarking/BenchmarkingPage';
import ReportsPage from './pages/reports/ReportsPage';
import CommunityPage from './pages/community/CommunityPage';

function PrivateRoute({ children }) {
  const { user, initialized } = useSelector((s) => s.auth);
  if (!initialized) return <div style={{ padding: 40, textAlign: 'center' }}>Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(restoreSession()); }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"       element={<Dashboard />} />
          <Route path="employees"       element={<EmployeesPage />} />
          <Route path="employees/:id"   element={<EmployeeDetail />} />
          <Route path="leave"           element={<LeavePage />} />
          <Route path="leave/calendar"  element={<LeaveCalendarPage />} />
          <Route path="leave/policies"  element={<LeavePoliciesPage />} />
          <Route path="payroll"         element={<PayrollPage />} />
          <Route path="benefits"        element={<BenefitsPage />} />
          <Route path="performance"     element={<PerformancePage />} />
          <Route path="compliance"      element={<CompliancePage />} />
          <Route path="onboarding"      element={<OnboardingPage />} />
          <Route path="documents"       element={<DocumentsPage />} />
          <Route path="time-tracking"   element={<TimeTrackingPage />} />
          <Route path="announcements"   element={<AnnouncementsPage />} />
          <Route path="recruitment"     element={<RecruitmentPage />} />
          <Route path="skills"          element={<SkillsPage />} />
          <Route path="succession"      element={<SuccessionPage />} />
          <Route path="learning"        element={<LearningPage />} />
          <Route path="workforce"       element={<WorkforcePage />} />
          <Route path="benchmarking"    element={<BenchmarkingPage />} />
          <Route path="reports"         element={<ReportsPage />} />
          <Route path="community"       element={<CommunityPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
