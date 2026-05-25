import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMe, changePassword } from '../api/api';

const ProfilePage = () => {
  const { user, role, refreshProfile } = useAuth();
  const [tab, setTab] = useState('profile');

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone_number: user?.phone_number || '',
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError]     = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError]     = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const handleFormChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setFormError(''); setFormSuccess('');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setFormLoading(true); setFormError(''); setFormSuccess('');
    try {
      await updateMe(form);
      await refreshProfile();
      setFormSuccess('Profile updated successfully.');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handlePwChange = (e) => {
    setPwForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPwError(''); setPwSuccess('');
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm) { setPwError('New passwords do not match.'); return; }
    if (pwForm.new_password.length < 8) { setPwError('New password must be at least 8 characters.'); return; }
    setPwLoading(true); setPwError(''); setPwSuccess('');
    try {
      await changePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password });
      setPwSuccess('Password changed successfully.');
      setPwForm({ current_password: '', new_password: '', confirm: '' });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header fade-up">
          <p className="section-eyebrow">Account</p>
          <h1>My Profile</h1>
        </div>

        <div className="profile-layout">
          {/* Sidebar */}
          <aside className="profile-sidebar fade-up">
            <div className="card">
              <div className="profile-avatar">{initials}</div>
              <div className="profile-name">{user?.full_name}</div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 2 }}>{user?.email}</p>
              <span className={`badge ${role === 'dealer' ? 'badge-confirmed' : 'badge-active'}`}
                style={{ marginTop: 8 }}>
                {role}
              </span>

              <nav className="profile-nav">
                <button
                  className={`profile-nav-item ${tab === 'profile' ? 'active' : ''}`}
                  onClick={() => setTab('profile')}
                >
                  👤 Edit Profile
                </button>
                <button
                  className={`profile-nav-item ${tab === 'password' ? 'active' : ''}`}
                  onClick={() => setTab('password')}
                >
                  🔒 Change Password
                </button>
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="fade-up fade-up-delay-1">
            {tab === 'profile' && (
              <div className="card">
                <h3 style={{ marginBottom: 24 }}>Edit Profile</h3>
                {formError   && <div className="alert alert-error">{formError}</div>}
                {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
                <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      className="form-input"
                      name="full_name"
                      value={form.full_name}
                      onChange={handleFormChange}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      className="form-input"
                      value={user?.email || ''}
                      disabled
                      style={{ opacity: 0.5, cursor: 'not-allowed' }}
                    />
                    <span className="form-error" style={{ color: 'var(--text-3)' }}>Email cannot be changed.</span>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      className="form-input"
                      name="phone_number"
                      value={form.phone_number}
                      onChange={handleFormChange}
                      placeholder="+923001234567"
                    />
                  </div>
                  <div>
                    <button className="btn btn-primary" type="submit" disabled={formLoading}>
                      {formLoading ? <><div className="spinner spinner-sm" /> Saving…</> : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {tab === 'password' && (
              <div className="card">
                <h3 style={{ marginBottom: 24 }}>Change Password</h3>
                {pwError   && <div className="alert alert-error">{pwError}</div>}
                {pwSuccess && <div className="alert alert-success">{pwSuccess}</div>}
                <form onSubmit={handlePasswordSave} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input
                      className="form-input"
                      type="password"
                      name="current_password"
                      value={pwForm.current_password}
                      onChange={handlePwChange}
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      className="form-input"
                      type="password"
                      name="new_password"
                      value={pwForm.new_password}
                      onChange={handlePwChange}
                      placeholder="Min 8 characters"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      className="form-input"
                      type="password"
                      name="confirm"
                      value={pwForm.confirm}
                      onChange={handlePwChange}
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <button className="btn btn-primary" type="submit" disabled={pwLoading}>
                      {pwLoading ? <><div className="spinner spinner-sm" /> Updating…</> : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
