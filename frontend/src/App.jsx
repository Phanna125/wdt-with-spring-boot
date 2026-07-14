import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useStore';
import './index.css';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Dashboard Pages
import DashboardLayout from './pages/dashboard/DashboardLayout';
import DashboardHome from './pages/dashboard/DashboardHome';
import GuestManager from './pages/dashboard/GuestManager';
import GuestMessages from './pages/dashboard/GuestMessages';
import EventManager from './pages/dashboard/EventManager';
import BudgetDashboard from './pages/dashboard/BudgetDashboard';
import SeatingChart from './pages/dashboard/SeatingChart';
import AnnouncementBoard from './pages/dashboard/AnnouncementBoard';
import MediaGallery from './pages/dashboard/MediaGallery';
import PaymentSetup from './pages/dashboard/PaymentSetup';
import RegistrationDesk from './pages/dashboard/RegistrationDesk';
import FinancialLedger from './pages/dashboard/FinancialLedger';

// Guest Portal Pages
import GuestPortal from './pages/guest/GuestPortal';

function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Guest Portal (Public - Token Based) */}
        <Route path="/invite/:token" element={<GuestPortal />} />

        {/* Dashboard (Protected) */}
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="guests" element={<GuestManager />} />
          <Route path="messages" element={<GuestMessages />} />
          <Route path="events" element={<EventManager />} />
          <Route path="budget" element={<BudgetDashboard />} />
          <Route path="seating" element={<SeatingChart />} />
          <Route path="announcements" element={<AnnouncementBoard />} />
          <Route path="media" element={<MediaGallery />} />
          <Route path="payments" element={<PaymentSetup />} />
          <Route path="registration-desk" element={<RegistrationDesk />} />
          <Route path="ledger" element={<FinancialLedger />} />
        </Route>

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
