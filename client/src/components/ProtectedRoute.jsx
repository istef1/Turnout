import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { homeFor, useAuth } from '../hooks/useAuth';
import TopBar from './TopBar';

// Rută protejată: fără token trimite la /autentificare?next=..., iar rolul greșit la pagina lui de start.
// Verificarea reală a rolului se face pe server; aici este doar pentru confort.
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to={`/autentificare?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <TopBar />
      <Outlet />
    </div>
  );
}
