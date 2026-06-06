import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import SSEListener from "@/components/SSEListener";
import Login from "@/pages/Login";
import VisitorTicketing from "@/pages/VisitorTicketing";
import VisitorPlay from "@/pages/VisitorPlay";
import VisitorDining from "@/pages/VisitorDining";
import VisitorComplaint from "@/pages/VisitorComplaint";
import OperatorCenter from "@/pages/OperatorCenter";
import MaintenanceCenter from "@/pages/MaintenanceCenter";
import FinanceDashboard from "@/pages/FinanceDashboard";
import AdminConsole from "@/pages/AdminConsole";
import MessagesCenter from "@/pages/MessagesCenter";
import { useAppStore } from "@/store/app";

function Protected({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user } = useAppStore();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <SSEListener />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          path="/visitor"
          element={
            <Protected roles={["visitor"]}>
              <AppLayout><VisitorTicketing /></AppLayout>
            </Protected>
          }
        />
        <Route
          path="/visitor/play"
          element={
            <Protected roles={["visitor"]}>
              <AppLayout><VisitorPlay /></AppLayout>
            </Protected>
          }
        />
        <Route
          path="/visitor/dining"
          element={
            <Protected roles={["visitor"]}>
              <AppLayout><VisitorDining /></AppLayout>
            </Protected>
          }
        />
        <Route
          path="/visitor/complaint"
          element={
            <Protected roles={["visitor"]}>
              <AppLayout><VisitorComplaint /></AppLayout>
            </Protected>
          }
        />

        <Route
          path="/operator"
          element={
            <Protected roles={["operator"]}>
              <AppLayout><OperatorCenter /></AppLayout>
            </Protected>
          }
        />

        <Route
          path="/maintenance"
          element={
            <Protected roles={["maintenance"]}>
              <AppLayout><MaintenanceCenter /></AppLayout>
            </Protected>
          }
        />

        <Route
          path="/finance"
          element={
            <Protected roles={["finance"]}>
              <AppLayout><FinanceDashboard /></AppLayout>
            </Protected>
          }
        />

        <Route
          path="/admin"
          element={
            <Protected roles={["admin"]}>
              <AppLayout><AdminConsole /></AppLayout>
            </Protected>
          }
        />

        <Route
          path="/messages"
          element={
            <Protected>
              <AppLayout><MessagesCenter /></AppLayout>
            </Protected>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
