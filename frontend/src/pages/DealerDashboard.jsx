import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getBookings, getVehicles } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

const fmt = (d) => new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });

const DealerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings]   = useState([]);
  const [vehicles, setVehicles]   = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([getBookings(), getVehicles()])
      .then(([bRes, vRes]) => {
        setBookings(bRes.data || []);
        setVehicles(vRes.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-wrapper"><Spinner /></div>;

  const totalRevenue  = bookings.filter((b) => ['Completed', 'Active'].includes(b.status))
    .reduce((s, b) => s + b.total_price, 0);
  const pendingCount  = bookings.filter((b) => b.status === 'Pending').length;
  const activeCount   = bookings.filter((b) => b.status === 'Active').length;
  const recentBookings = bookings.slice(0, 6);

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header fade-up">
          <p className="section-eyebrow">Dealer</p>
          <h1>Welcome back, {user?.full_name?.split(' ')[0] || 'Dealer'}</h1>
          <p>Here's what's happening with your listings today.</p>
        </div>

        {/* Stats */}
        <div className="stats-row fade-up">
          <div className="stat-card">
            <div className="stat-card-label">Total Vehicles</div>
            <div className="stat-card-value">{vehicles.length}</div>
            <div className="stat-card-sub">Active listings</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">Total Bookings</div>
            <div className="stat-card-value">{bookings.length}</div>
            <div className="stat-card-sub">All time</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">Pending Requests</div>
            <div className="stat-card-value" style={{ color: 'var(--orange)' }}>{pendingCount}</div>
            <div className="stat-card-sub">Awaiting your action</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">Total Revenue</div>
            <div className="stat-card-value" style={{ color: 'var(--gold)', fontSize: '1.6rem' }}>
              {Number(totalRevenue).toLocaleString('en-PK')}
            </div>
            <div className="stat-card-sub">PKR from completed rentals</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card fade-up mb-32">
          <h4 style={{ marginBottom: 16 }}>Quick Actions</h4>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/dealer/vehicles/new')}>
              + Add Vehicle
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/dealer/bookings')}>
              Manage Bookings
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/dealer/vehicles')}>
              My Vehicles
            </button>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="fade-up">
          <div className="flex-between mb-16">
            <h3>Recent Bookings</h3>
            <Link to="/dealer/bookings" style={{ fontSize: '0.875rem', color: 'var(--gold)' }}>
              View all →
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No bookings yet</h3>
              <p>Add vehicles to start receiving booking requests.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Customer</th>
                    <th>Dates</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr
                      key={b._id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/dealer/bookings/${b._id}`)}
                    >
                      <td className="td-main">
                        {b.vehicle_id ? `${b.vehicle_id.make} ${b.vehicle_id.model}` : '—'}
                      </td>
                      <td>{b.customer_id?.full_name || '—'}</td>
                      <td>{fmt(b.start_date)} → {fmt(b.end_date)}</td>
                      <td style={{ color: 'var(--gold)', fontWeight: 500 }}>
                        PKR {Number(b.total_price).toLocaleString('en-PK')}
                      </td>
                      <td><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DealerDashboard;
