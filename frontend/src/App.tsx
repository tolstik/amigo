import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api/client";
import type { AuthSession, Overview } from "./api/types";
import { AppLayout } from "./components/AppLayout";
import { LoadingState } from "./components/AsyncState";
import { useApi, type ApiState } from "./hooks/useApi";
import { LoginPage } from "./pages/LoginPage";
import { GlobalLoadingPopup } from "./components/GlobalLoadingPopup";

const OverviewPage = lazy(() => import("./pages/OverviewPage").then((m) => ({ default: m.OverviewPage })));
const ProgressPage = lazy(() => import("./pages/ProgressPage").then((m) => ({ default: m.ProgressPage })));
const CompositionPage = lazy(() => import("./pages/CompositionPage").then((m) => ({ default: m.CompositionPage })));
const CircumferencePage = lazy(() => import("./pages/CircumferencePage").then((m) => ({ default: m.CircumferencePage })));
const PressurePage = lazy(() => import("./pages/PressurePage").then((m) => ({ default: m.PressurePage })));
const ActivityPage = lazy(() => import("./pages/ActivityPage").then((m) => ({ default: m.ActivityPage })));
const SwimmingPage = lazy(() => import("./pages/SwimmingPage").then((m) => ({ default: m.SwimmingPage })));
const RecoveryPage = lazy(() => import("./pages/RecoveryPage").then((m) => ({ default: m.RecoveryPage })));
const LabsPage = lazy(() => import("./pages/LabsPage").then((m) => ({ default: m.LabsPage })));
const LabsUploadPage = lazy(() => import("./pages/LabsUploadPage").then((m) => ({ default: m.LabsUploadPage })));
const LabDocumentPage = lazy(() => import("./pages/LabDocumentPage").then((m) => ({ default: m.LabDocumentPage })));
const LabAnalytePage = lazy(() => import("./pages/LabAnalytePage").then((m) => ({ default: m.LabAnalytePage })));
const DocumentViewerPage = lazy(() => import("./pages/DocumentViewerPage").then((m) => ({ default: m.DocumentViewerPage })));
const StudiesPage = lazy(() => import("./pages/StudiesPage").then((m) => ({ default: m.StudiesPage })));
const StudyDocumentPage = lazy(() => import("./pages/StudyDocumentPage").then((m) => ({ default: m.StudyDocumentPage })));
const AssistantPage = lazy(() => import("./pages/AssistantPage").then((m) => ({ default: m.AssistantPage })));
const DoctorReportPage = lazy(() => import("./pages/DoctorReportPage").then((m) => ({ default: m.DoctorReportPage })));
const DataQualityPage = lazy(() => import("./pages/DataQualityPage").then((m) => ({ default: m.DataQualityPage })));
const JournalPage = lazy(() => import("./pages/JournalPage").then((m) => ({ default: m.JournalPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage })));

export type OverviewContext = ApiState<Overview>;

function PrivateApp({ session, onLogout }: { session: AuthSession; onLogout: () => void }) {
  const loadOverview = useCallback((signal: AbortSignal) => api.overview(signal), []);
  const overview = useApi(loadOverview);
  useEffect(() => {
    const refreshVisible = () => {
      if (document.visibilityState === "visible") overview.reload();
    };
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    const timer = window.setInterval(refreshVisible, 5 * 60_000);
    return () => {
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
      window.clearInterval(timer);
    };
  }, [overview.reload]);

  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route element={<AppLayout overview={overview} session={session} onLogout={onLogout} />}>
          <Route index element={<OverviewPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="history" element={<Navigate to="/progress#history" replace />} />
          <Route path="data-quality" element={<DataQualityPage />} />
          <Route path="pressure" element={<PressurePage />} />
          <Route path="composition" element={<CompositionPage />} />
          <Route path="circumference" element={<CircumferencePage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="swimming" element={<SwimmingPage />} />
          <Route path="recovery" element={<RecoveryPage />} />
          <Route path="labs" element={<LabsPage />} />
          <Route path="labs/upload" element={<LabsUploadPage />} />
          <Route path="labs/documents/:id" element={<LabDocumentPage />} />
          <Route path="labs/documents/:id/view" element={<DocumentViewerPage kind="lab" />} />
          <Route path="labs/analytes/:id" element={<LabAnalytePage />} />
          <Route path="studies" element={<StudiesPage />} />
          <Route path="studies/:id" element={<StudyDocumentPage />} />
          <Route path="studies/:id/view" element={<DocumentViewerPage kind="study" />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="reports/doctor" element={<DoctorReportPage />} />
          <Route path="journal" element={<JournalPage />} />
          <Route path="profile" element={<ProfilePage onLogout={onLogout} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export function App() {
  const [session, setSession] = useState<AuthSession | null | undefined>(undefined);
  useEffect(() => {
    const controller = new AbortController();
    api.session(controller.signal).then(setSession).catch(() => setSession(null));
    const unauthorized = () => setSession(null);
    window.addEventListener("amigo:unauthorized", unauthorized);
    return () => { controller.abort(); window.removeEventListener("amigo:unauthorized", unauthorized); };
  }, []);
  return <>
    {session === undefined
      ? <div className="login-shell"><span className="spinner" /><span>Проверяем доступ…</span></div>
      : session === null
        ? <LoginPage onLogin={setSession} />
        : <PrivateApp session={session} onLogout={() => setSession(null)} />}
    <GlobalLoadingPopup />
  </>;
}
