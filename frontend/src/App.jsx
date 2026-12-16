// Routes. Owner: Dev 1. Ready.
import { Link, Route, Routes } from "react-router-dom";
import SosPage from "./pages/SosPage.jsx";
import TrackingPage from "./pages/TrackingPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import { USE_MOCK } from "./api.js";

export default function App() {
  return (
    <div className="app">
      <nav className="nav">
        <Link to="/" className="brand">🚁 SafeDrones</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/login">Login</Link>
        {USE_MOCK && <span className="mock-badge">MOCK DATA</span>}
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<SosPage />} />
          <Route path="/track/:id" element={<TrackingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>
    </div>
  );
}
