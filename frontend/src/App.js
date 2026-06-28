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
import PayrollPage from './pages/payroll/PayrollPage';
import BenefitsPage from './pages/benefits/BenefitsPage';
import PerformancePage from './pages/performance/PerformancePage';
import CompliancePage from './pages/compliance/CompliancePage';
import OnboardingPage from './pages/onboarding/OnboardingPage';
import DocumentsPage from './pages/documents/DocumentsPage';
import TimeTrackingPage from './pages/timetracking/TimeTrackingPage';
import AnnouncementsPage from './pages/announcements/AnnouncementsPage';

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
          <Route path="dashboard"     element={<Dashboard />} />
          <Route path="employees"     element={<EmployeesPage />} />
          <Route path="employees/:id" element={<EmployeeDetail />} />
          <Route path="leave"         element={<LeavePage />} />
          <Route path="payroll"       element={<PayrollPage />} />
          <Route path="benefits"      element={<BenefitsPage />} />
          <Route path="performance"   element={<PerformancePage />} />
          <Route path="compliance"    element={<CompliancePage />} />
          <Route path="onboarding"    element={<OnboardingPage />} />
          <Route path="documents"     element={<DocumentsPage />} />
          <Route path="time-tracking" element={<TimeTrackingPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
