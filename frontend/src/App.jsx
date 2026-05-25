import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage       from './pages/LandingPage';
import LoginPage         from './pages/LoginPage';
import RegisterPage      from './pages/RegisterPage';
import VehiclesPage      from './pages/VehiclesPage';
import VehicleDetailPage from './pages/VehicleDetailPage';
import ProfilePage       from './pages/ProfilePage';

// Customer pages
import MyBookingsPage    from './pages/MyBookingsPage';
import BookingDetailPage from './pages/BookingDetailPage';

// Dealer pages
import DealerDashboard   from './pages/DealerDashboard';
import DealerVehiclesPage, { VehicleFormPage } from './pages/DealerVehiclesPage';
import DealerBookingsPage, { DealerBookingDetailPage } from './pages/DealerBookingsPage';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Navbar />
      <Routes>
        {/* ── Public ────────────────────────────────────── */}
        <Route path="/"          element={<LandingPage />} />
        <Route path="/login"     element={<LoginPage />} />
        <Route path="/register"  element={<RegisterPage />} />
        <Route path="/vehicles"  element={<VehiclesPage />} />
        <Route path="/vehicles/:id" element={<VehicleDetailPage />} />

        {/* ── Any authenticated user ─────────────────────── */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* ── Customer only ──────────────────────────────── */}
        <Route element={<ProtectedRoute role="customer" />}>
          <Route path="/my-bookings"     element={<MyBookingsPage />} />
          <Route path="/my-bookings/:id" element={<BookingDetailPage />} />
        </Route>

        {/* ── Dealer only ────────────────────────────────── */}
        <Route element={<ProtectedRoute role="dealer" />}>
          <Route path="/dealer/dashboard"           element={<DealerDashboard />} />
          <Route path="/dealer/vehicles"            element={<DealerVehiclesPage />} />
          <Route path="/dealer/vehicles/new"        element={<VehicleFormPage />} />
          <Route path="/dealer/vehicles/:id/edit"   element={<VehicleFormPage />} />
          <Route path="/dealer/bookings"            element={<DealerBookingsPage />} />
          <Route path="/dealer/bookings/:id"        element={<DealerBookingDetailPage />} />
        </Route>

        {/* ── Fallback ───────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
