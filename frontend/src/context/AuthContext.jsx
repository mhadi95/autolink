import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe } from '../api/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);   // full user profile from /users/me
  const [token, setToken]     = useState(() => localStorage.getItem('autolink_token'));
  const [role, setRole]       = useState(() => localStorage.getItem('autolink_role'));
  const [loading, setLoading] = useState(true);

  // Fetch full profile whenever a token exists
  const fetchProfile = useCallback(async () => {
    try {
      const data = await getMe();
      setUser(data.data);
    } catch {
      // Token invalid / expired — clear everything
      localStorage.removeItem('autolink_token');
      localStorage.removeItem('autolink_role');
      setToken(null);
      setRole(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token, fetchProfile]);

  const loginUser = (tokenValue, userRole) => {
    localStorage.setItem('autolink_token', tokenValue);
    localStorage.setItem('autolink_role', userRole);
    setToken(tokenValue);
    setRole(userRole);
  };

  const logout = () => {
    localStorage.removeItem('autolink_token');
    localStorage.removeItem('autolink_role');
    setToken(null);
    setRole(null);
    setUser(null);
  };

  const refreshProfile = () => fetchProfile();

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        loading,
        isAuthenticated: !!token,
        isCustomer: role === 'customer',
        isDealer:   role === 'dealer',
        loginUser,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
