import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, session, setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);

// Rolurile vin din backend în engleză: volunteer, donor, coordinator, admin.
export const isCoordinator = (u) => u && ['coordinator', 'admin'].includes(u.role);
export const homeFor = (u) => (isCoordinator(u) ? '/panou' : '/evenimente');
export const ROLE_LABEL = { volunteer: 'voluntar', donor: 'donator', coordinator: 'coordonator', admin: 'administrator' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(session.user);
  const navigate = useNavigate();

  useEffect(() => {
    // Token expirat (401): utilizatorul este trimis la autentificare, apoi înapoi la pagina cerută.
    setUnauthorizedHandler(() => {
      setUser(null);
      navigate(`/autentificare?next=${encodeURIComponent(window.location.pathname)}`);
    });
  }, [navigate]);

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    session.save(data.token, data.user);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    session.clear();
    setUser(null);
    navigate('/autentificare');
  };

  const updateUser = (changes) => {
    const next = { ...user, ...changes };
    session.save(session.token, next);
    setUser(next);
  };

  return <AuthContext.Provider value={{ user, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
