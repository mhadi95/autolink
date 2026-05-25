import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const dropRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          Auto<span>Link</span>
        </Link>

        {/* Nav links */}
        <div className="navbar-links">
          <NavLink to="/vehicles" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Browse Vehicles
          </NavLink>

          {isAuthenticated && role === 'dealer' && (
            <>
              <NavLink to="/dealer/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
              <NavLink to="/dealer/vehicles" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                My Vehicles
              </NavLink>
              <NavLink to="/dealer/bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Bookings
              </NavLink>
            </>
          )}

          {isAuthenticated && role === 'customer' && (
            <NavLink to="/my-bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              My Bookings
            </NavLink>
          )}
        </div>

        {/* Auth actions */}
        <div className="navbar-actions">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          ) : (
            <div className="user-menu" ref={dropRef}>
              <button className="user-btn" onClick={() => setOpen((v) => !v)}>
                <div className="user-avatar">{initials}</div>
                <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.full_name?.split(' ')[0] || 'Account'}
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-3)' }}>▼</span>
              </button>

              {open && (
                <div className="user-dropdown">
                  <div className="dropdown-role">{role}</div>
                  <div className="dropdown-divider" />
                  <Link to="/profile" onClick={() => setOpen(false)}>
                    <span>👤</span> Profile
                  </Link>
                  {role === 'customer' && (
                    <Link to="/my-bookings" onClick={() => setOpen(false)}>
                      <span>📋</span> My Bookings
                    </Link>
                  )}
                  {role === 'dealer' && (
                    <>
                      <Link to="/dealer/dashboard" onClick={() => setOpen(false)}>
                        <span>📊</span> Dashboard
                      </Link>
                      <Link to="/dealer/vehicles" onClick={() => setOpen(false)}>
                        <span>🚗</span> My Vehicles
                      </Link>
                      <Link to="/dealer/bookings" onClick={() => setOpen(false)}>
                        <span>📋</span> Bookings
                      </Link>
                    </>
                  )}
                  <div className="dropdown-divider" />
                  <button onClick={handleLogout} style={{ color: 'var(--red) !important' }}>
                    <span>→</span> Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
