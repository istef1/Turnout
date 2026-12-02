import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { homeFor, useAuth } from './hooks/useAuth';
import AuthPage from './pages/AuthPage';
import CoordinatorLayout from './pages/CoordinatorLayout';
import DashboardPage from './pages/DashboardPage';
import EventDetailPage from './pages/EventDetailPage';
import EventsPage from './pages/EventsPage';
import NewEventPage from './pages/NewEventPage';
import NotFoundPage from './pages/NotFoundPage';
import PrivacyPage from './pages/PrivacyPage';

// Rutele aplicației. Fiecare ecran din prototipul Figma are propria rută.
export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? homeFor(user) : '/autentificare'} replace />} />
      <Route path="/autentificare" element={<AuthPage />} />
      <Route path="/politica-confidentialitate" element={<PrivacyPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/evenimente" element={<EventsPage />} />
        <Route path="/evenimente/:id" element={<EventDetailPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={['coordinator', 'admin']} />}>
        <Route path="/panou" element={<CoordinatorLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="evenimente" element={<NewEventPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
