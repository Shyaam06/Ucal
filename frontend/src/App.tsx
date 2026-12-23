import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { AbsenteeismPage } from "./pages/AbsenteeismPage";
import { AuthErrorPage } from "./pages/AuthErrorPage";
import { DataQualityPage } from "./pages/DataQualityPage";
import { DepartmentsPage } from "./pages/DepartmentsPage";
import { DiversityPage } from "./pages/DiversityPage";
import { HeadcountPage } from "./pages/HeadcountPage";
import { HiringExitsPage } from "./pages/HiringExitsPage";
import { HrCostPage } from "./pages/HrCostPage";
import { LoginPage } from "./pages/LoginPage";
import { OverviewPage } from "./pages/OverviewPage";
import { ProfilePage } from "./pages/ProfilePage";

function ProtectedDashboard({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedDashboard>
                <OverviewPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/headcount"
            element={
              <ProtectedDashboard>
                <HeadcountPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/hiring-exits"
            element={
              <ProtectedDashboard>
                <HiringExitsPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/absenteeism"
            element={
              <ProtectedDashboard>
                <AbsenteeismPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/diversity"
            element={
              <ProtectedDashboard>
                <DiversityPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/departments"
            element={
              <ProtectedDashboard>
                <DepartmentsPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/hr-cost"
            element={
              <ProtectedDashboard>
                <HrCostPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/data-quality"
            element={
              <ProtectedDashboard>
                <DataQualityPage />
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/profile"
            element={
              <ProtectedDashboard>
                <ProfilePage />
              </ProtectedDashboard>
            }
          />
          <Route path="/auth/error" element={<AuthErrorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
