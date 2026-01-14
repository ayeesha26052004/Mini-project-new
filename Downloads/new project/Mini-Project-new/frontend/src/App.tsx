import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";

import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const DatasetsPage = lazy(() => import("./pages/Datasets"));
const InferencePage = lazy(() => import("./pages/Inference"));
const BulkPredictionPage = lazy(() => import("./pages/BulkPrediction"));
const ModelReportPage = lazy(() => import("./pages/ModelReport"));
const LoginPage = lazy(() => import("./pages/Login"));
const RegisterPage = lazy(() => import("./pages/Register"));

const App = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
            <LoginPage />
          </Suspense>
        }
      />
      <Route
        path="/register"
        element={
          <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
            <RegisterPage />
          </Suspense>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
                <Dashboard />
              </Suspense>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/datasets"
        element={
          <ProtectedRoute>
            <Layout>
              <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
                <DatasetsPage />
              </Suspense>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/inference"
        element={
          <ProtectedRoute>
            <Layout>
              <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
                <InferencePage />
              </Suspense>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/bulk-prediction"
        element={
          <ProtectedRoute>
            <Layout>
              <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
                <BulkPredictionPage />
              </Suspense>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/model-report"
        element={
          <ProtectedRoute>
            <Layout>
              <Suspense fallback={<div className="p-6 text-slate-200">Loading...</div>}>
                <ModelReportPage />
              </Suspense>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default App;