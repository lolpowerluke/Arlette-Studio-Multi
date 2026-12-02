import { lazy, Suspense } from 'react';
import ErrorBoundary from "./components/ErrorBoundary";
import RequireRole from "@/components/RequireRole";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Catalog from './pages/Catalog';
import Header from './components/Header';
import ThemeProvider from '@/context/ThemeProvider';
import { ROLE_HOME } from '@/lib/routes';
import "./css/App.css"

const LoginPage = lazy(() => import("./pages/LoginPage"));
const NeedsWizard = lazy(() => import("./pages/NeedsWizard"));
const MatchResult = lazy(() => import("./pages/MatchResult"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminWebsite = lazy(() => import("./pages/AdminWebsite"));
const AdminBuggies = lazy(() => import("./pages/AdminBuggies"));
const BuggyAdd = lazy(() => import("./pages/BuggyAdd"));
const BuggyEdit = lazy(() => import("./pages/BuggyEdit"));
const AdminVolunteers = lazy(() => import("./pages/AdminVolunteers"));
const VolunteerAdd = lazy(() => import("./pages/VolunteerAdd"));
const VolunteerEdit = lazy(() => import("./pages/VolunteerEdit"));

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return <Navigate to={ROLE_HOME[user.role]} replace />;
}

function AppShell() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  );
}
// we sure we want declarative instead of data mode?
// Feel free to change it to whatever you want; I just made it like this bc copied from diff project of mine
function AppRoutes() {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          {/* no header */}
          <Route path="/login" element={<ErrorBoundary label="Login"><LoginPage /></ErrorBoundary>} />

          {/* header */}
          <Route element={<AppShell />}>
            {/* any logged-in role (admins also browse the catalogue) */}
            <Route element={<RequireRole />}>
              <Route path="/catalogus" element={<ErrorBoundary label="Catalogus"><Catalog /></ErrorBoundary>} />
              <Route path="/noden" element={<ErrorBoundary label="Noden"><NeedsWizard /></ErrorBoundary>} />
              <Route path="/noden/resultaat" element={<ErrorBoundary label="Resultaat"><MatchResult /></ErrorBoundary>} />
              <Route path="/buggy/:id" element={<ErrorBoundary label="Buggy"><ProductPage /></ErrorBoundary>} />
            </Route>

            {/* admin only */}
            <Route element={<RequireRole role="admin" />}>
              <Route path="/admin" element={<ErrorBoundary label="Dashboard"><AdminDashboard /></ErrorBoundary>} />
              <Route path="/admin/website" element={<ErrorBoundary label="Website"><AdminWebsite /></ErrorBoundary>} />
              <Route path="/admin/buggies" element={<ErrorBoundary label="Buggy's"><AdminBuggies /></ErrorBoundary>} />
              <Route path="/admin/buggies/nieuw" element={<ErrorBoundary label="Nieuwe buggy"><BuggyAdd /></ErrorBoundary>} />
              <Route path="/admin/buggies/:id" element={<ErrorBoundary label="Buggy"><BuggyEdit /></ErrorBoundary>} />
              <Route path="/admin/vrijwilligers" element={<ErrorBoundary label="Vrijwilligers"><AdminVolunteers /></ErrorBoundary>} />
              <Route path="/admin/vrijwilligers/nieuw" element={<ErrorBoundary label="Account aanmaken"><VolunteerAdd /></ErrorBoundary>} />
              <Route path="/admin/vrijwilligers/:id" element={<ErrorBoundary label="Account"><VolunteerEdit /></ErrorBoundary>} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider pollMs={60000}>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
