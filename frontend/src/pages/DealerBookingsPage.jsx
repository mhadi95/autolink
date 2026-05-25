import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBookings, getBookingById, updateBookingStatus } from '../api/api';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

const fmt = (d) => new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });

// Valid status transitions a dealer can make
const TRANSITIONS = {
  Pending:   ['Confirmed', 'Rejected'],
  Confirmed: ['Active', 'Rejected'],
  Active:    ['Completed'],
};

/* ── Dealer Booking Detail ───────────────────────────────────────── */
export const DealerBookingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState('');

  const load = () => {
    setLoading(true);
    getBookingById(id)
      .then((res) => setBooking(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleStatus = async (newStatus) => {
    setUpdating(true); setUpdateError(''); setUpdateSuccess('');
    try {
      await updateBookingStatus(id, newStatus);
      setUpdateSuccess(`Booking status updated to ${newStatus}.`);
      load();
    } catch (err) {
      setUpdateError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="page-wrapper"><Spinner /></div>;
  if (error)   return <div className="page-wrapper"><div className="container"><div className="alert alert-error mt-24">{error}</div></div></div>;
  if (!booking) return null;

  const v = booking.vehicle_id;
  const c = booking.customer_id;
  const nextStatuses = TRANSITIONS[booking.status] || [];

  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ padding: '24px 0 0', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--text-3)' }}>
          <Link to="/dealer/bookings" style={{ color: 'var(--text-3)' }}>← Bookings</Link>
        </div>

        <div className="page-header fade-up">
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p className="section-eyebrow">Booking Management</p>
              <h1 style={{ fontSize: '1.8rem' }}>
                {v ? `${v.make} ${v.model}` : 'Booking'}
              </h1>
            </div>
            <StatusBadge status={booking.status} />
          </div>
        </div>

        {updateError   && <div className="alert alert-error">{updateError}</div>}
        {updateSuccess && <div className="alert alert-success">{updateSuccess}</div>}

        <div className="grid-2" style={{ marginBottom: 32 }}>
          {/* Booking Info */}
          <div className="card">
            <h4 style={{ marginBottom: 18 }}>Booking Details</h4>
            {[
              ['Pick-up Date',   fmt(booking.start_date)],
              ['Return Date',    fmt(booking.end_date)],
              ['Payment Method', booking.payment_method],
              ['Total Amount',   `PKR ${Number(booking.total_price).toLocaleString('en-PK')}`],
              ['Booked On',      fmt(booking.created_at)],
              booking.cancel_reason ? ['Cancel Reason', booking.cancel_reason] : null,
            ].filter(Boolean).map(([label, val]) => (
              <div key={label} className="total-line" style={{ fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-2)' }}>{label}</span>
                <span style={{ color: 'var(--text)', fontWeight: 500 }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Customer Info */}
          <div className="card">
            <h4 style={{ marginBottom: 18 }}>Customer Details</h4>
            {c ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="user-avatar" style={{ width: 44, height: 44, fontSize: '1rem' }}>
                    {c.full_name?.[0]?.toUpperCase() || 'C'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, color: 'var(--text)' }}>{c.full_name}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>{c.email}</div>
                  </div>
                </div>
                {c.phone_number && (
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
                    📞 {c.phone_number}
                  </div>
                )}
              </div>
            ) : (
              <p style={{ color: 'var(--text-3)' }}>Customer info unavailable</p>
            )}
          </div>
        </div>

        {/* Vehicle Card */}
        {v && (
          <div className="card fade-up mb-32">
            <h4 style={{ marginBottom: 16 }}>Vehicle</h4>
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--text)', marginBottom: 4 }}>
                  {v.make} {v.model} ({v.year})
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>
                  📍 {v.city} &nbsp;·&nbsp; PKR {Number(v.daily_rate).toLocaleString('en-PK')} / day
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Link to={`/vehicles/${v._id}`} className="btn btn-outline btn-sm">View Listing</Link>
                <Link to={`/dealer/vehicles/${v._id}/edit`} className="btn btn-outline btn-sm">Edit Listing</Link>
              </div>
            </div>
          </div>
        )}

        {/* Status Actions */}
        {nextStatuses.length > 0 && (
          <div className="card fade-up">
            <h4 style={{ marginBottom: 8 }}>Update Booking Status</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', marginBottom: 18 }}>
              Current status: <strong style={{ color: 'var(--text)' }}>{booking.status}</strong>
            </p>
            <div className="action-btn-group">
              {nextStatuses.map((s) => (
                <button
                  key={s}
                  disabled={updating}
                  onClick={() => handleStatus(s)}
                  className={`btn ${
                    s === 'Confirmed' ? 'btn-success' :
                    s === 'Active'    ? 'btn-primary' :
                    s === 'Completed' ? 'btn-primary' :
                    'btn-danger'
                  }`}
                >
                  {updating ? <div className="spinner spinner-sm" /> : null}
                  {s === 'Confirmed' && '✓ Confirm'}
                  {s === 'Active'    && '▶ Mark Active'}
                  {s === 'Completed' && '✓ Mark Completed'}
                  {s === 'Rejected'  && '✕ Reject'}
                </button>
              ))}
            </div>
          </div>
        )}

        {nextStatuses.length === 0 && !['Cancelled'].includes(booking.status) && (
          <div className="alert alert-info" style={{ marginTop: 0 }}>
            This booking is <strong>{booking.status}</strong> — no further status changes available.
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Dealer Bookings List ────────────────────────────────────────── */
const DealerBookingsPage = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [filter, setFilter]     = useState('');

  useEffect(() => {
    getBookings()
      .then((res) => setBookings(res.data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter
    ? bookings.filter((b) => b.status === filter)
    : bookings;

  const STATUSES = ['', 'Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled', 'Rejected'];

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header fade-up">
          <p className="section-eyebrow">Dealer</p>
          <h1>Booking Requests</h1>
          <p>Manage all booking requests for your vehicles.</p>
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`}
            >
              {s || 'All'} {s && `(${bookings.filter((b) => b.status === s).length})`}
            </button>
          ))}
        </div>

        {loading ? <Spinner /> : error ? (
          <div className="alert alert-error">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No {filter || ''} bookings</h3>
            <p>Bookings for your vehicles will appear here.</p>
          </div>
        ) : (
          <div className="table-wrap fade-up">
            <table>
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Customer</th>
                  <th>Pick-up</th>
                  <th>Return</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b._id}>
                    <td className="td-main">
                      {b.vehicle_id ? `${b.vehicle_id.make} ${b.vehicle_id.model}` : '—'}
                    </td>
                    <td>{b.customer_id?.full_name || '—'}</td>
                    <td>{fmt(b.start_date)}</td>
                    <td>{fmt(b.end_date)}</td>
                    <td style={{ color: 'var(--gold)', fontWeight: 500 }}>
                      PKR {Number(b.total_price).toLocaleString('en-PK')}
                    </td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => navigate(`/dealer/bookings/${b._id}`)}
                      >
                        Manage →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DealerBookingsPage;
