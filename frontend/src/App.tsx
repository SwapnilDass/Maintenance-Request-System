import { useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { NotificationBell } from "./components/NotificationBell";
import { homeFor } from "./auth/roles";
import { initials } from "./lib/requests";
import { AdminCategoriesPage } from "./pages/AdminCategoriesPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { AllRequestsPage } from "./pages/AllRequestsPage";
import { AssignedRequestsPage } from "./pages/AssignedRequestsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { MyRequestsPage } from "./pages/MyRequestsPage";
import { RequestDetailPage } from "./pages/RequestDetailPage";
import { SubmitRequestPage } from "./pages/SubmitRequestPage";
import "./App.css";

// the tabs managers and admins use to move between their pages (sprint 3)
const MANAGER_TABS = [
  { to: "/manager", label: "Requests" },
  { to: "/manager/dashboard", label: "Dashboard" },
];
const ADMIN_TABS = [
  { to: "/admin", label: "Users" },
  { to: "/admin/categories", label: "Categories" },
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/requests", label: "Requests" },
];

// top bar with the app name, who's logged in, the bell and log out - shown on every logged in page.
// tabs (optional) shows a row of links under it
function Layout({ children, tabs }: { children: ReactNode; tabs?: { to: string; label: string }[] }) {
  const { user, logout } = useAuth();

  // role-customer, role-technician, ... sets the color used across the page (avatar, box headers, tabs - see App.css)
  return (
    <div className={`app-shell role-${(user?.role ?? "").toLowerCase()}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">
            {/* small wrench mark */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            Maintenance Requests
          </span>
          <div className="topbar-right">
            <span className="topbar-user">
              <span className="avatar" aria-hidden="true">
                {initials(user?.name ?? "")}
              </span>
              <span className="topbar-name">{user?.name}</span>
              <span className="role-tag">{user?.role}</span>
            </span>
            {/* every role gets notifications about their requests (story #8) */}
            <NotificationBell />
            <button type="button" className="btn-secondary" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="page-main">
        {tabs && (
          <nav className="tabs" aria-label="Sections">
            {tabs.map((t) => (
              // end = only highlight /manager on /manager itself, not on /manager/dashboard
              <NavLink key={t.to} to={t.to} end className={({ isActive }) => (isActive ? "tab tab-active" : "tab")}>
                {t.label}
              </NavLink>
            ))}
          </nav>
        )}
        {children}
      </main>
    </div>
  );
}

// the customer/employee page - submit a request + see my requests (stories #2 and #3)
function CustomerHome() {
  // bumped after a successful submit so "My requests" reloads and shows the new one
  const [requestsVersion, setRequestsVersion] = useState(0);

  return (
    <Layout>
      <SubmitRequestPage onSubmitted={() => setRequestsVersion((v) => v + 1)} />
      <MyRequestsPage refreshKey={requestsVersion} />
    </Layout>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* already logged in -> skip the login page */}
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <LoginPage />} />

      <Route
        path="/requests"
        element={
          <ProtectedRoute roles={["CUSTOMER"]}>
            <CustomerHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/technician"
        element={
          <ProtectedRoute roles={["TECHNICIAN"]}>
            <Layout>
              <AssignedRequestsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <Layout tabs={MANAGER_TABS}>
              <AllRequestsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      {/* manager dashboard (story #11) */}
      <Route
        path="/manager/dashboard"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <Layout tabs={MANAGER_TABS}>
              <DashboardPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      {/* admin pages (sprint 3): users (#9), categories (#10), plus the manager's dashboard and request list */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <Layout tabs={ADMIN_TABS}>
              <AdminUsersPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <Layout tabs={ADMIN_TABS}>
              <AdminCategoriesPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <Layout tabs={ADMIN_TABS}>
              <DashboardPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/requests"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <Layout tabs={ADMIN_TABS}>
              <AllRequestsPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* request detail with notes (story #7) - every role can open it, the backend checks they're allowed to see that request */}
      <Route
        path="/requests/:id"
        element={
          <ProtectedRoute roles={["CUSTOMER", "TECHNICIAN", "MANAGER", "ADMIN"]}>
            <Layout>
              <RequestDetailPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* anything else -> your own home page, or login if you're logged out */}
      <Route path="*" element={<Navigate to={user ? homeFor(user.role) : "/login"} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
