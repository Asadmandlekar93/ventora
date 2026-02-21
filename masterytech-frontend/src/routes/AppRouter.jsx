import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import ProtectedRoute from "../components/ProtectedRoute";
import MainLayout from "../layout/MainLayout";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Workspace from "../pages/Workspace";
import Competitive from "../pages/Competitive";
import Career from "../pages/Career";
import Planner from "../pages/Planner";

const Analytics = lazy(() => import("../pages/Analytics"));

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/workspace/:unitId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Workspace />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Suspense fallback={null}>
                  <Analytics />
                </Suspense>
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/competitive"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Competitive />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/career"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Career />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/planner"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Planner />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}
