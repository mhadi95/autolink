import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/api';

const RegisterPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '', email: '', password: '', phone_number: '', role: 'customer',
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { full_name, email, password, role } = form;
    if (!full_name || !email || !password || !role) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await register(form);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-bg" />
      <div className="auth-card fade-up" style={{ maxWidth: 500 }}>
        <div className="auth-logo">Auto<span>Link</span></div>
        <h2 className="auth-title">Create account</h2>
        <p className="auth-subtitle">Join AutoLink as a Customer or Dealer</p>

        {/* Role selector */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginBottom: 24,
            padding: 6,
            background: 'var(--surface-2)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
          }}
        >
          {['customer', 'dealer'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setForm((f) => ({ ...f, role: r }))}
              style={{
                padding: '9px',
                borderRadius: 6,
                border: 'none',
                fontSize: '0.875rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s',
                background: form.role === r ? 'var(--gold)' : 'transparent',
                color: form.role === r ? '#0C0B0A' : 'var(--text-2)',
              }}
            >
              {r === 'customer' ? '🧑 Customer' : '🏢 Dealer'}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="form-input"
              name="full_name"
              placeholder="Muhammad Ali"
              value={form.full_name}
              onChange={handleChange}
              autoComplete="name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password * (min 8 chars)</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              className="form-input"
              name="phone_number"
              placeholder="+923001234567"
              value={form.phone_number}
              onChange={handleChange}
              autoComplete="tel"
            />
          </div>

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? (
              <><div className="spinner spinner-sm" /> Creating account…</>
            ) : `Create ${form.role === 'dealer' ? 'Dealer' : 'Customer'} Account →`}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
