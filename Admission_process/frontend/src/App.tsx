import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Toaster as HotToaster } from 'react-hot-toast';
import { store, RootState } from './store';
import API from './services/api';
import { loginSuccess, logout } from './store/authSlice';
import { forceLogout } from './utils/auth.utils';
import { activityHeartbeat } from './services/activityHeartbeat';
import { AcademicYearProvider } from './context/AcademicYearContext';
import {
  SessionBootstrapContext,
  SessionBootstrapStatus,
} from './context/SessionBootstrapContext';

// ─── Always-eager shell & public homepage ─────────────────────────────────────
import LandingPage from './pages/common/LandingPage';
import GlobalFooter from './components/common/GlobalFooter';
import TopLoadingBar from './components/common/TopLoadingBar';
import PwaManager from './components/PwaManager';
import './pages/admission/src/index.css';

// ─── Lazy Layouts ─────────────────────────────────────────────────────────────
const ProtectedLayout = lazy(() => import('./components/layout/ProtectedLayout'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const PrincipalLayout = lazy(() => import('./components/layout/PrincipalLayout'));
const DeanLayout = lazy(() => import('./components/layout/DeanLayout'));
const HodLayout = lazy(() => import('./components/layout/HodLayout'));
const FacultyLayout = lazy(() => import('./components/layout/FacultyLayout'));
const StudentLayout = lazy(() => import('./components/layout/StudentLayout'));
const CyberAdminLayout = lazy(() => import('./components/layout/CyberAdminLayout'));
const AgentShieldDashboard = lazy(() => import('./pages/cyberadmin/agentshield/AgentShieldDashboard'));

// ─── Student Pages ────────────────────────────────────────────────────────────
const StudentOverviewPage = lazy(() => import('./pages/student/StudentOverviewPage'));
const StudentAttendancePage = lazy(() => import('./pages/student/StudentAttendancePage'));
const StudentMarksPage = lazy(() => import('./pages/student/StudentMarksPage'));
const StudentProfilePage = lazy(() => import('./pages/student/StudentProfilePage'));

// ─── Faculty Pages ────────────────────────────────────────────────────────────
const FacultyOverviewPage = lazy(() => import('./pages/faculty/FacultyOverviewPage'));
const FacultyAttendancePage = lazy(() => import('./pages/faculty/FacultyAttendancePage'));
const FacultyAllSubjectAttendancePage = lazy(() => import('./pages/faculty/FacultyAllSubjectAttendancePage'));
const FacultyStudentAttendancePage = lazy(() => import('./pages/faculty/FacultyStudentAttendancePage'));
const FacultyAnalyticsPage = lazy(() => import('./pages/faculty/FacultyAnalyticsPage'));
const FacultyProfilePage = lazy(() => import('./pages/faculty/FacultyProfilePage'));

// ─── Faculty Bitwise Marks Pages ──────────────────────────────────────────────
const FacultyMarksDashboardPage = lazy(() => import('./pages/faculty/marks/FacultyMarksDashboardPage'));
const FacultyMarksSubjectSelectPage = lazy(() => import('./pages/faculty/marks/FacultyMarksSubjectSelectPage'));
const FacultyMarksConfigPage = lazy(() => import('./pages/faculty/marks/FacultyMarksConfigPage'));
const FacultyMarksGridPage = lazy(() => import('./pages/faculty/marks/FacultyMarksGridPage'));
const FacultyAssignmentConfigPage = lazy(() => import('./pages/faculty/marks/FacultyAssignmentConfigPage'));
const FacultyAssignmentMarksPage = lazy(() => import('./pages/faculty/marks/FacultyAssignmentMarksPage'));
const FacultyFinalInternalMarksPage = lazy(() => import('./pages/faculty/marks/FacultyFinalInternalMarksPage'));
const FacultyExternalMarksPage = lazy(() => import('./pages/faculty/marks/FacultyExternalMarksPage'));

// ─── Common Pages ─────────────────────────────────────────────────────────────
const LoginPage = lazy(() => import('./pages/common/LoginPage'));
const AdmissionTypeSelection = lazy(() =>
  import('./pages/common/AdmissionTypeSelection').then((m) => ({ default: m.AdmissionTypeSelection }))
);
const ProvisionalAcknowledgement = lazy(() =>
  import('./pages/common/ProvisionalAcknowledgement').then((m) => ({ default: m.ProvisionalAcknowledgement }))
);
const ModuleUnavailablePage = lazy(() => import('./pages/common/ModuleUnavailablePage'));
const PrivacyPolicyPage = lazy(() => import('./pages/common/PrivacyPolicyPage'));
const TermsOfUsePage = lazy(() => import('./pages/common/TermsOfUsePage'));

// ─── Dean Pages ───────────────────────────────────────────────────────────────
const DeanDashboardPage = lazy(() => import('./pages/dean/DeanDashboardPage'));
const DepartmentsPage = lazy(() => import('./pages/dean/academic/DepartmentsPage'));
const DepartmentAcademicInfoPage = lazy(() => import('./pages/dean/academic/DepartmentAcademicInfoPage'));
const HodListPage = lazy(() => import('./pages/dean/hod/HodListPage'));
const CreateHodPage = lazy(() => import('./pages/dean/hod/CreateHodPage'));
const HodDetailPage = lazy(() => import('./pages/dean/hod/HodDetailPage'));
const HodAssignmentPage = lazy(() => import('./pages/dean/hod/HodAssignmentPage'));
const HodHistoryPage = lazy(() => import('./pages/dean/hod/HodHistoryPage'));
const FacultyListPage = lazy(() => import('./pages/dean/faculty/FacultyListPage'));
const DeanCreateFacultyPage = lazy(() => import('./pages/dean/faculty/DeanCreateFacultyPage'));
const DeanBulkFacultyImportPage = lazy(() => import('./pages/dean/faculty/DeanBulkFacultyImportPage'));
const DeanArchivedFacultyPage = lazy(() => import('./pages/dean/faculty/DeanArchivedFacultyPage'));
const FacultyAuthorizationPage = lazy(() => import('./pages/dean/faculty/FacultyAuthorizationPage'));
const FacultyReviewPage = lazy(() => import('./pages/dean/faculty/FacultyReviewPage'));
const FacultyAssignmentsPage = lazy(() => import('./pages/dean/faculty/FacultyAssignmentsPage'));
const DeanFacultyDetailPage = lazy(() => import('./pages/dean/faculty/DeanFacultyDetailPage'));
const DeanFacultyRegeneratePasswordPage = lazy(() => import('./pages/dean/faculty/DeanFacultyRegeneratePasswordPage'));
const DeanArchiveFacultyPage = lazy(() => import('./pages/dean/faculty/DeanArchiveFacultyPage'));
const DeanProfilePage = lazy(() => import('./pages/dean/DeanProfilePage'));
const DeanGoogleDriveBackupPage = lazy(() => import('./pages/dean/settings/DeanGoogleDriveBackupPage'));

// ─── HOD Pages ────────────────────────────────────────────────────────────────
const HodDashboardPage = lazy(() => import('./pages/hod/HodDashboardPage'));
const HodStudentsPage = lazy(() => import('./pages/hod/HodStudentsPage'));
const HodStudentsSemesterPage = lazy(() => import('./pages/hod/HodStudentsSemesterPage'));
const HodSemesterCohortPage = lazy(() => import('./pages/hod/HodSemesterCohortPage'));
const HodStudentsSectionPage = lazy(() => import('./pages/hod/HodStudentsSectionPage'));
const HodSectionDetailPage = lazy(() => import('./pages/hod/HodSectionDetailPage'));
const HodSectionAllocatePage = lazy(() => import('./pages/hod/HodSectionAllocatePage'));
const HodStudentDetailPage = lazy(() => import('./pages/hod/HodStudentDetailPage'));
const HodFacultyListPage = lazy(() => import('./pages/hod/HodFacultyListPage'));
const HodFacultyManagePage = lazy(() => import('./pages/hod/HodFacultyManagePage'));
const HodFacultyAssignmentsPage = lazy(() => import('./pages/hod/HodFacultyAssignmentsPage'));
const HodSubjectsPage = lazy(() => import('./pages/hod/HodSubjectsPage'));
const HodAttendanceOverviewPage = lazy(() => import('./pages/hod/HodAttendanceOverviewPage'));
const HodAttendanceDefaultersPage = lazy(() => import('./pages/hod/HodAttendanceDefaultersPage'));
const HodAcademicsOverviewPage = lazy(() => import('./pages/hod/HodAcademicsOverviewPage'));
const HodBitwiseAnalysisPage = lazy(() => import('./pages/hod/HodBitwiseAnalysisPage'));
const HodStudentPerformancePage = lazy(() => import('./pages/hod/HodStudentPerformancePage'));
const HodReportsPage = lazy(() => import('./pages/hod/HodReportsPage'));
const HodSettingsPage = lazy(() => import('./pages/hod/HodSettingsPage'));
const HodProfilePage = lazy(() => import('./pages/hod/HodProfilePage'));
const HodPublishAttendanceMarksPage = lazy(() => import('./pages/hod/HodPublishAttendanceMarksPage'));

// ─── Admission Portal ─────────────────────────────────────────────────────────
const AdmissionAuthProvider = lazy(() =>
  import('./pages/admission/src/context/AuthContext').then((m) => ({ default: m.AuthProvider }))
);
const AdmissionLogin = lazy(() => import('./pages/admission/src/pages/Login'));
const AdmissionRegister = lazy(() => import('./pages/admission/src/pages/Register'));
const AdmissionAuthLayout = lazy(() => import('./pages/admission/src/layouts/AuthLayout'));
const AdmissionDashboardLayout = lazy(() => import('./pages/admission/src/layouts/DashboardLayout'));
const AdmissionStudentDashboard = lazy(() => import('./pages/admission/src/pages/student/StudentDashboard'));
const AdmissionForm = lazy(() => import('./pages/admission/src/pages/student/AdmissionForm'));
const ProvisionalAdmissionForm = lazy(() =>
  import('./pages/admission/src/pages/student/ProvisionalAdmissionForm').then((m) => ({
    default: m.ProvisionalAdmissionForm,
  }))
);
const AdmissionSupportPage = lazy(() => import('./pages/admission/src/pages/student/SupportPage'));
const AdmissionCancellationPage = lazy(() => import('./pages/admission/src/pages/student/AdmissionCancellationPage'));

// ─── Admin Pages ──────────────────────────────────────────────────────────────
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdmissionQueuePage = lazy(() => import('./pages/admin/admissions/AdmissionQueuePage'));
const AdmissionReviewPage = lazy(() => import('./pages/admin/admissions/AdmissionReviewPage'));
const DocumentVerificationWorkspace = lazy(() => import('./pages/admin/admissions/DocumentVerificationWorkspace'));
const AdminProvisionalAdmissionsPage = lazy(() =>
  import('./pages/admin/admissions/AdminProvisionalAdmissionsPage').then((m) => ({
    default: m.AdminProvisionalAdmissionsPage,
  }))
);
const PrincipalManagementPage = lazy(() => import('./pages/admin/users/PrincipalManagementPage'));
const StudentsDashboardPage = lazy(() => import('./pages/admin/admissions/StudentsDashboardPage'));
const CancellationRequestsPage = lazy(() => import('./pages/admin/admissions/CancellationRequestsPage'));
const StudentViewPage = lazy(() =>
  import('./pages/admin/admissions/StudentViewPage').then((m) => ({ default: m.StudentViewPage }))
);
const AdminUsnAllocationPage = lazy(() => import('./pages/admin/admissions/AdminUsnAllocationPage'));
const AdminStudentDocumentsPage = lazy(() =>
  import('./pages/admin/admissions/AdminStudentDocumentsPage').then((m) => ({
    default: m.AdminStudentDocumentsPage,
  }))
);
const BulkDocumentExportPage = lazy(() =>
  import('./pages/admin/admissions/BulkDocumentExportPage').then((m) => ({
    default: m.BulkDocumentExportPage,
  }))
);
const AdminPromotionPage = lazy(() =>
  import('./pages/admin/admissions/AdminPromotionPage').then((m) => ({ default: m.AdminPromotionPage }))
);
const StudentExportPage = lazy(() =>
  import('./pages/admin/admissions/StudentExportPage').then((m) => ({ default: m.StudentExportPage }))
);
const ExistingStudentOnboardingPage = lazy(() =>
  import('./pages/admin/students/ExistingStudentOnboardingPage').then((m) => ({
    default: m.ExistingStudentOnboardingPage,
  }))
);

const AdminNotificationsPage = lazy(() => import('./pages/admin/communications/AdminNotificationsPage'));
const AdminAnnouncementsPage = lazy(() => import('./pages/admin/communications/AdminAnnouncementsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/analytics/AdminAnalyticsPage'));
const AdminProfilePage = lazy(() => import('./pages/admin/AdminProfilePage'));
const CredentialManagementPage = lazy(() => import('./pages/admin/settings/CredentialManagementPage'));
const AdminSystemSettingsPage = lazy(() => import('./pages/admin/settings/AdminSystemSettingsPage'));
const AdminAuditLogsPage = lazy(() => import('./pages/admin/settings/AdminAuditLogsPage'));

// ─── Principal Pages ──────────────────────────────────────────────────────────
const PrincipalDashboardPage = lazy(() => import('./pages/principal/PrincipalDashboardPage'));
const PrincipalFacultyListPage = lazy(() => import('./pages/principal/PrincipalFacultyListPage'));
const CollegeAnalyticsPage = lazy(() => import('./pages/principal/CollegeAnalyticsPage'));
const ReportGenerationPage = lazy(() => import('./pages/principal/ReportGenerationPage'));
const PrincipalProfilePage = lazy(() => import('./pages/principal/PrincipalProfilePage'));
const PrincipalAdmissionQueuePage = lazy(() =>
  import('./pages/principal/PrincipalAdmissionQueuePage').then((m) => ({
    default: m.PrincipalAdmissionQueuePage,
  }))
);
const PrincipalAdmissionReviewPage = lazy(() =>
  import('./pages/principal/PrincipalAdmissionReviewPage').then((m) => ({
    default: m.PrincipalAdmissionReviewPage,
  }))
);
const PrincipalFacultyAuthorizationPage = lazy(() =>
  import('./pages/principal/PrincipalFacultyAuthorizationPage').then((m) => ({
    default: m.PrincipalFacultyAuthorizationPage,
  }))
);
const PrincipalFacultyReviewPage = lazy(() =>
  import('./pages/principal/PrincipalFacultyReviewPage').then((m) => ({
    default: m.PrincipalFacultyReviewPage,
  }))
);

// ─── Public route helper ──────────────────────────────────────────────────────
const PUBLIC_EXACT_PATHS = new Set([
  '/',
  '/login',
  '/privacy-policy',
  '/terms-of-use',
  '/support',
  '/admission/type',
  '/admission/login',
  '/admission/register',
  '/unauthorized',
  '/module-unavailable',
]);

const isPublicPath = (pathname: string): boolean =>
  PUBLIC_EXACT_PATHS.has(pathname) || pathname.startsWith('/admission/acknowledgement/');

// ─── Fallback Pages ───────────────────────────────────────────────────────────
const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F8FAFC] dark:bg-[#0b0f19]">
    <img src="/logo.png" alt="JCER Logo" className="w-14 h-14 object-contain" />
    <div className="size-8 rounded-full border-4 border-blue-100 border-t-[#0F4C81] animate-spin" />
    <p className="text-slate-600 dark:text-slate-300 font-bold tracking-tight text-xs uppercase">
      Loading page…
    </p>
  </div>
);

const UnauthorizedPage: React.FC = () => (
  <div className="min-h-screen bg-slate-950 flex flex-col justify-between items-center p-6 text-center text-white">
    <div className="my-auto flex flex-col items-center justify-center">
      <h1 className="text-4xl font-extrabold text-rose-500">403 — Access Denied</h1>
      <p className="text-slate-400 mt-2 text-sm">You do not have permission to view this resource.</p>
      <a href="/login" className="mt-6 text-indigo-400 hover:underline text-sm font-semibold">Back to Login</a>
    </div>
    <GlobalFooter isDark className="mt-auto z-10 bg-transparent border-transparent" />
  </div>
);

const NotFoundPage: React.FC = () => (
  <div className="min-h-screen bg-slate-950 flex flex-col justify-between items-center p-6 text-center text-white">
    <div className="my-auto flex flex-col items-center justify-center">
      <h1 className="text-4xl font-extrabold text-indigo-500">404 — Not Found</h1>
      <p className="text-slate-400 mt-2 text-sm">The page you are looking for does not exist.</p>
      <a href="/" className="mt-6 text-indigo-400 hover:underline text-sm font-semibold">Back to Home</a>
    </div>
    <GlobalFooter isDark className="mt-auto z-10 bg-transparent border-transparent" />
  </div>
);

// ─── Role-based root redirect ─────────────────────────────────────────────────
const RoleBasedRedirect: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const role = user?.role;

  if (role === 'CYBERADMIN') {
    return <Navigate to="/cyberadmin/agentshield" replace />;
  }
  if (role === 'STUDENT') {
    return <Navigate to="/student/dashboard" replace />;
  }
  if (role === 'ADMIN' || role === 'SUPER_ADMIN') return <Navigate to="/admin/dashboard" replace />;
  if (role === 'PRINCIPAL') return <Navigate to="/principal/dashboard" replace />;
  if (role === 'DEAN') return <Navigate to="/dean/dashboard" replace />;
  if (role === 'HOD') return <Navigate to="/hod/dashboard" replace />;
  if (role === 'FACULTY' || role === 'TEACHER') return <Navigate to="/faculty/dashboard" replace />;

  return <Navigate to="/module-unavailable" replace />;
};

// ─── Non-blocking session bootstrap ───────────────────────────────────────────
const AUTH_BOOTSTRAP_TIMEOUT_MS = 12000;

const AuthBootstrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const isPublic = isPublicPath(location.pathname);
  const reduxToken = useSelector((state: RootState) => state.auth.token);

  const [sessionStatus, setSessionStatus] = useState<SessionBootstrapStatus>(() =>
    localStorage.getItem('token') ? 'checking' : 'unauthenticated'
  );
  const [failedToken, setFailedToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // If the user obtains a fresh token (e.g. signs in after a cold-start failure), clear error state
  useEffect(() => {
    if (reduxToken && failedToken && reduxToken !== failedToken) {
      setFailedToken(null);
      setSessionStatus('verified');
    }
  }, [reduxToken, failedToken]);

  const handleRetry = useCallback(() => {
    setFailedToken(null);
    setSessionStatus('checking');
    setAttempt((prev) => prev + 1);
  }, []);

  const handleSignInAgain = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setFailedToken(null);
    dispatch(logout());
    setSessionStatus('unauthenticated');
    const targetLogin = location.pathname.startsWith('/admission') ? '/admission/login' : '/login';
    window.location.replace(targetLogin);
  }, [dispatch, location.pathname]);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('token');

    if (!token) {
      setSessionStatus('unauthenticated');
      return;
    }

    const verify = async () => {
      try {
        const res = await API.get('/auth/status', {
          timeout: AUTH_BOOTSTRAP_TIMEOUT_MS,
        });
        if (!active) return;

        if (res.data?.success && res.data?.data?.user) {
          dispatch(loginSuccess({ user: res.data.data.user, token }));
          activityHeartbeat.start();
          setFailedToken(null);
          setSessionStatus('verified');
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          dispatch(logout());
          setFailedToken(null);
          setSessionStatus('unauthenticated');
          if (!isPublicPath(window.location.pathname)) {
            forceLogout(true);
          }
        }
      } catch (err: any) {
        if (!active) return;
        const statusCode = err?.response?.status;

        if (statusCode === 401 || statusCode === 403) {
          // Token explicitly rejected by backend — clear session
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          dispatch(logout());
          setFailedToken(null);
          setSessionStatus('unauthenticated');
          if (!isPublicPath(window.location.pathname)) {
            forceLogout(true);
          }
        } else {
          // Network error / Render cold-start timeout — do not hang indefinitely
          setFailedToken(token);
          setSessionStatus('error');
        }
      }
    };

    verify();

    return () => {
      active = false;
    };
  }, [dispatch, attempt]);

  // Never block public routes (including `/`) on backend initialization or cold starts
  if (!isPublic && sessionStatus === 'checking') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-neutral-900 px-6 text-center">
        <div className="size-12 rounded-full border-4 border-indigo-100 border-t-[#0F4C81] animate-spin" />
        <p className="text-slate-600 dark:text-neutral-300 font-bold tracking-tight text-xs uppercase">
          Verifying session…
        </p>
      </div>
    );
  }

  // On protected routes, if backend is temporarily unreachable, fail gracefully with clear actions
  if (!isPublic && sessionStatus === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0b0f19] px-6 text-center">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-lg space-y-5">
          <img src="/logo.png" alt="JCER Logo" className="w-14 h-14 object-contain mx-auto" />
          <div className="space-y-2">
            <h1 className="text-lg font-extrabold text-[#0B4F8A] dark:text-white">
              Unable to reach JCER ERP Server
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              The server may be starting up or temporarily unavailable. Please retry in a few seconds, or return to the homepage.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
            <button
              type="button"
              onClick={handleRetry}
              className="px-5 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#155e9e] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              Retry
            </button>
            <a
              href="/"
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition-colors"
            >
              Home
            </a>
            <button
              type="button"
              onClick={handleSignInAgain}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#0F4C81] border border-slate-300 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SessionBootstrapContext.Provider value={sessionStatus}>
      {children}
    </SessionBootstrapContext.Provider>
  );
};

// ─── Root App ─────────────────────────────────────────────────────────────────
export const App: React.FC = () => (
  <Provider store={store}>
    <TopLoadingBar />
    <PwaManager />
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="colored"
    />
    <HotToaster position="top-right" />
    <BrowserRouter>
      <AcademicYearProvider>
        <AuthBootstrap>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              {/* ── Public ── */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-of-use" element={<TermsOfUsePage />} />
              <Route path="/support" element={<AdmissionSupportPage />} />
              <Route path="/admission/type" element={<AdmissionTypeSelection />} />
              <Route path="/admission/acknowledgement/:id" element={<ProvisionalAcknowledgement />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="/module-unavailable" element={<ModuleUnavailablePage />} />

              {/* ── Admission Portal — Public auth pages ── */}
              <Route
                element={
                  <AdmissionAuthProvider>
                    <AdmissionAuthLayout />
                  </AdmissionAuthProvider>
                }
              >
                <Route path="/admission/login" element={<AdmissionLogin />} />
                <Route path="/admission/register" element={<AdmissionRegister />} />
              </Route>

              {/* ── Protected (authenticated roles) ── */}
              <Route element={<ProtectedLayout />}>
                <Route path="/dashboard-redirect" element={<RoleBasedRedirect />} />

                {/* ── Admission Student Portal ── */}
                <Route
                  path="admission"
                  element={
                    <AdmissionAuthProvider>
                      <AdmissionDashboardLayout />
                    </AdmissionAuthProvider>
                  }
                >
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<AdmissionStudentDashboard />} />
                  <Route path="application" element={<AdmissionForm />} />
                  <Route path="provisional" element={<ProvisionalAdmissionForm />} />
                  <Route path="support" element={<AdmissionSupportPage />} />
                  <Route path="cancellation" element={<AdmissionCancellationPage />} />
                </Route>
                <Route path="support" element={<Navigate to="/admission/support" replace />} />

                {/* ── Admin Portal ── */}
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                  <Route path="profile" element={<AdminProfilePage />} />

                  {/* Admission queue & review */}
                  <Route path="admissions/queue" element={<AdmissionQueuePage defaultStatus="QUEUE" />} />
                  <Route path="admissions/resubmitted" element={<AdmissionQueuePage defaultStatus="RESUBMITTED" />} />
                  <Route path="admissions/rejected" element={<AdmissionQueuePage defaultStatus="REJECTED" />} />
                  <Route path="admissions/verified" element={<AdmissionQueuePage defaultStatus="APPROVED" />} />
                  <Route path="admissions/corrections" element={<AdmissionQueuePage defaultStatus="CORRECTION_REQUIRED" />} />

                  <Route path="admissions/enrolled" element={<AdmissionQueuePage defaultStatus="ENROLLED" />} />
                  <Route path="admissions/approved" element={<AdmissionQueuePage defaultStatus="ENROLLED" />} />
                  <Route path="admissions/cancellations" element={<CancellationRequestsPage />} />
                  <Route path="admissions/usn" element={<AdminUsnAllocationPage />} />
                  <Route path="admissions/history" element={<AdmissionQueuePage defaultStatus="ALL" />} />
                  <Route path="admissions/review/:id" element={<AdmissionReviewPage />} />
                  <Route path="admissions/workspace/:id" element={<DocumentVerificationWorkspace />} />
                  <Route path="admissions/provisional" element={<AdminProvisionalAdmissionsPage />} />
                  <Route path="admissions/provisional/:id" element={<AdminProvisionalAdmissionsPage />} />
                  <Route path="admissions/promotion" element={<AdminPromotionPage />} />
                  <Route path="documents/:applicationId" element={<AdminStudentDocumentsPage />} />
                  <Route path="documents/bulk" element={<BulkDocumentExportPage />} />

                  <Route path="students" element={<StudentsDashboardPage />} />
                  <Route path="students/existing-onboarding" element={<ExistingStudentOnboardingPage />} />
                  <Route path="student-export" element={<StudentExportPage />} />
                  <Route path="students/view/:id" element={<StudentViewPage />} />
                  <Route path="users/principals" element={<PrincipalManagementPage />} />
                  <Route path="credentials" element={<CredentialManagementPage />} />

                  {/* Communications */}
                  <Route path="notifications" element={<AdminNotificationsPage />} />
                  <Route path="announcements" element={<AdminAnnouncementsPage />} />
                  <Route path="reports" element={<ReportGenerationPage />} />

                  {/* Settings */}
                  <Route path="settings/system" element={<AdminSystemSettingsPage />} />
                  <Route path="settings/logs" element={<AdminAuditLogsPage />} />
                </Route>

                {/* ── Principal Portal ── */}
                <Route path="principal" element={<PrincipalLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<PrincipalDashboardPage />} />
                  <Route path="admissions" element={<PrincipalAdmissionQueuePage defaultStatus="APPROVED" />} />
                  <Route path="admissions/pending" element={<PrincipalAdmissionQueuePage defaultStatus="APPROVED" />} />
                  <Route path="admissions/approved" element={<PrincipalAdmissionQueuePage defaultStatus="ENROLLED" />} />
                  <Route path="admissions/rejected" element={<PrincipalAdmissionQueuePage defaultStatus="REJECTED" />} />
                  <Route path="admissions/history" element={<PrincipalAdmissionQueuePage defaultStatus="ALL" />} />
                  <Route path="admissions/review/:id" element={<PrincipalAdmissionReviewPage />} />
                  <Route path="students" element={<StudentsDashboardPage readOnly={true} />} />
                  <Route path="student-export" element={<StudentExportPage readOnly={true} />} />
                  <Route path="students/view/:id" element={<StudentViewPage />} />
                  <Route path="faculty" element={<PrincipalFacultyListPage />} />
                  <Route path="faculty/authorizations" element={<PrincipalFacultyAuthorizationPage />} />
                  <Route path="faculty/authorizations/:id" element={<PrincipalFacultyReviewPage />} />
                  <Route path="analytics" element={<CollegeAnalyticsPage />} />
                  <Route path="reports" element={<ReportGenerationPage />} />
                  <Route path="profile" element={<PrincipalProfilePage />} />
                </Route>

                {/* ── Dean Academics Portal ── */}
                <Route path="dean" element={<DeanLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<DeanDashboardPage />} />

                  {/* Academic Structure */}
                  <Route path="academic/departments" element={<DepartmentsPage />} />
                  <Route path="academic/departments/:id" element={<DepartmentAcademicInfoPage />} />

                  {/* HOD Management */}
                  <Route path="hods" element={<HodListPage />} />
                  <Route path="hods/create" element={<CreateHodPage />} />
                  <Route path="hods/assignments" element={<HodAssignmentPage />} />
                  <Route path="hods/history" element={<HodHistoryPage />} />
                  <Route path="hods/:id" element={<HodDetailPage />} />

                  {/* Faculty Management */}
                  <Route path="faculty" element={<FacultyListPage />} />
                  <Route path="faculty/create" element={<DeanCreateFacultyPage />} />
                  <Route path="faculty/bulk-import" element={<DeanBulkFacultyImportPage />} />
                  <Route path="faculty/archived" element={<DeanArchivedFacultyPage />} />
                  <Route path="faculty/authorizations" element={<FacultyAuthorizationPage />} />
                  <Route path="faculty/authorizations/:id" element={<FacultyReviewPage />} />
                  <Route path="faculty/assignments" element={<FacultyAssignmentsPage />} />
                  <Route path="faculty/:id" element={<DeanFacultyDetailPage />} />
                  <Route path="faculty/:id/archive" element={<DeanArchiveFacultyPage />} />
                  <Route path="faculty/:facultyId/archive" element={<DeanArchiveFacultyPage />} />
                  <Route path="faculty/:id/regenerate-password" element={<DeanFacultyRegeneratePasswordPage />} />
                  <Route path="faculty/:facultyId/regenerate-password" element={<DeanFacultyRegeneratePasswordPage />} />

                  {/* Profile & Account Settings */}
                  <Route path="profile" element={<DeanProfilePage />} />
                  <Route path="settings/google-drive" element={<DeanGoogleDriveBackupPage />} />
                </Route>

                {/* ── HOD Portal ── */}
                <Route path="hod" element={<HodLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<HodDashboardPage />} />

                  {/* Students & Section Allocations */}
                  <Route path="students" element={<HodStudentsPage />} />
                  <Route path="students/semesters" element={<HodStudentsSemesterPage />} />
                  <Route path="students/semesters/:semester" element={<HodSemesterCohortPage />} />
                  <Route path="students/sections" element={<HodStudentsSectionPage />} />
                  <Route path="section-allocation" element={<Navigate to="/hod/students/sections" replace />} />
                  <Route path="students/sections/:sectionId" element={<HodSectionDetailPage />} />
                  <Route path="students/sections/:sectionId/allocate" element={<HodSectionAllocatePage />} />
                  <Route path="students/:id" element={<HodStudentDetailPage />} />

                  {/* Faculty */}
                  <Route path="faculty" element={<HodFacultyListPage />} />
                  <Route path="faculty/create" element={<Navigate to="/hod/faculty" replace />} />
                  <Route path="faculty/assignments" element={<HodFacultyAssignmentsPage />} />
                  <Route path="faculty/authorizations" element={<HodFacultyListPage />} />
                  <Route path="faculty/:id" element={<HodFacultyManagePage />} />

                  {/* Subjects */}
                  <Route path="subjects" element={<HodSubjectsPage />} />
                  <Route path="subjects/assign" element={<HodFacultyAssignmentsPage />} />
                  <Route path="subjects/semesters" element={<HodSubjectsPage />} />

                  {/* Attendance */}
                  <Route path="attendance" element={<HodAttendanceOverviewPage />} />
                  <Route path="attendance/semesters" element={<HodAttendanceOverviewPage />} />
                  <Route path="attendance/subjects" element={<HodAttendanceOverviewPage />} />
                  <Route path="attendance/sections" element={<HodAttendanceOverviewPage />} />
                  <Route path="attendance/defaulters" element={<HodAttendanceDefaultersPage />} />

                  {/* Academics */}
                  <Route path="academics" element={<HodAcademicsOverviewPage />} />
                  <Route path="academics/subjects" element={<HodAcademicsOverviewPage />} />
                  <Route path="academics/bitwise" element={<HodBitwiseAnalysisPage />} />
                  <Route path="academics/performance" element={<HodStudentPerformancePage />} />
                  <Route path="publish" element={<HodPublishAttendanceMarksPage />} />
                  <Route path="release" element={<Navigate to="/hod/publish" replace />} />

                  {/* Reports & Settings */}
                  <Route path="reports" element={<HodReportsPage />} />
                  <Route path="settings" element={<HodSettingsPage />} />
                  <Route path="profile" element={<HodProfilePage />} />
                </Route>

                {/* ── Faculty Portal ── */}
                <Route path="faculty" element={<FacultyLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<FacultyOverviewPage />} />
                  <Route path="overview" element={<FacultyOverviewPage />} />
                  <Route path="attendance" element={<FacultyAttendancePage />} />
                  <Route path="all-subject-attendance" element={<FacultyAllSubjectAttendancePage />} />
                  <Route path="student-attendance" element={<FacultyStudentAttendancePage />} />
                  <Route path="analytics" element={<FacultyAnalyticsPage />} />
                  <Route path="profile" element={<FacultyProfilePage />} />
                  <Route path="settings" element={<FacultyProfilePage />} />

                  {/* ── Bitwise Marks Entry Module ── */}
                  <Route path="marks" element={<FacultyMarksDashboardPage />} />
                  <Route path="bitwise-marks" element={<FacultyMarksDashboardPage />} />
                  <Route path="marks/semesters/:semester" element={<FacultyMarksSubjectSelectPage />} />
                  <Route path="marks/config" element={<FacultyMarksConfigPage />} />
                  <Route path="marks/grid" element={<FacultyMarksGridPage />} />
                  <Route path="marks/assignments" element={<FacultyAssignmentMarksPage />} />
                  <Route path="marks/assignments/config" element={<FacultyAssignmentConfigPage />} />
                  <Route path="marks/final-internal" element={<FacultyFinalInternalMarksPage />} />
                  <Route path="marks/external" element={<FacultyExternalMarksPage />} />
                </Route>

                {/* ── CyberAdmin AgentShield Portal ── */}
                <Route path="cyberadmin" element={<CyberAdminLayout />}>
                  <Route index element={<Navigate to="agentshield" replace />} />
                  <Route path="agentshield" element={<AgentShieldDashboard />} />
                </Route>

                {/* ── Student Portal ── */}
                <Route path="student" element={<StudentLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<StudentOverviewPage />} />
                  <Route path="overview" element={<StudentOverviewPage />} />
                  <Route path="attendance" element={<StudentAttendancePage />} />
                  <Route path="marks" element={<StudentMarksPage />} />
                  <Route path="profile" element={<StudentProfilePage />} />
                </Route>
              </Route>

              {/* ── 404 ── */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AuthBootstrap>
      </AcademicYearProvider>
    </BrowserRouter>
  </Provider>
);

export default App;
