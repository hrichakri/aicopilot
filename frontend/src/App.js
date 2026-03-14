import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Dashboard      from "./components/Dashboard";
import ApplicationForm from "./pages/ApplicationForm";
import ApplicationsList from "./pages/ApplicationsList";
import Login          from "./pages/Login";
import AISuggestions  from "./pages/AISuggestions";
import RiskAnalysis   from "./pages/RiskAnalysis";
import Reports        from "./pages/Reports";
import Settings       from "./pages/Settings";
// Quick AI Tool pages
import ScanDocuments     from "./pages/tools/ScanDocuments";
import ValidateForm      from "./pages/tools/ValidateForm";
import PredictRejection  from "./pages/tools/PredictRejection";
import AutoFill          from "./pages/tools/AutoFill";
import VerifyDocuments   from "./pages/tools/VerifyDocuments";
import QuickCheck        from "./pages/tools/QuickCheck";
import AISuggestionsTools from "./pages/tools/AISuggestionsTools";
import BulkUpload        from "./pages/tools/BulkUpload";

import "./index.css";

function App() {
  const [operator, setOperator] = useState(
    () => localStorage.getItem("csc_operator") || null
  );

  const handleLogin = (operatorName) => {
    localStorage.setItem("csc_operator", operatorName);
    setOperator(operatorName);
  };

  const handleLogout = () => {
    localStorage.removeItem("csc_operator");
    setOperator(null);
  };

  const Protected = ({ children }) =>
    operator ? children : <Navigate to="/login" replace />;

  const dashboardEl = (
    <Protected>
      <Dashboard onLogout={handleLogout} operator={operator} />
    </Protected>
  );

  return (
    <Router>
      <Routes>
        {/* Auth */}
        <Route path="/login" element={
          operator ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />
        } />

        {/* Dashboard (default) */}
        <Route path="/"          element={dashboardEl} />
        <Route path="/dashboard" element={dashboardEl} />

        {/* All sidebar pages */}
        <Route path="/application"   element={<Protected><ApplicationForm /></Protected>} />
        <Route path="/applications"  element={<Protected><ApplicationsList /></Protected>} />
        <Route path="/ai-suggestions" element={<Protected><AISuggestions /></Protected>} />
        <Route path="/risk-analysis"  element={<Protected><RiskAnalysis /></Protected>} />
        <Route path="/reports"        element={<Protected><Reports /></Protected>} />
        <Route path="/settings"       element={<Protected><Settings /></Protected>} />

        {/* Quick AI Tool routes */}
        <Route path="/scan-documents"      element={<Protected><ScanDocuments /></Protected>} />
        <Route path="/validate-form"       element={<Protected><ValidateForm /></Protected>} />
        <Route path="/predict-rejection"   element={<Protected><PredictRejection /></Protected>} />
        <Route path="/auto-fill"           element={<Protected><AutoFill /></Protected>} />
        <Route path="/verify-documents"    element={<Protected><VerifyDocuments /></Protected>} />
        <Route path="/quick-check"         element={<Protected><QuickCheck /></Protected>} />
        <Route path="/ai-suggestions-tool" element={<Protected><AISuggestionsTools /></Protected>} />
        <Route path="/bulk-upload"         element={<Protected><BulkUpload /></Protected>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to={operator ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </Router>
  );
}

export default App;
