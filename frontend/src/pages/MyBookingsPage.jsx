import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBookings } from '../api/api';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

const fmt = (d) => new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });

const MyBookingsPage = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  useEffect(() => {
    getBookings()
      .then((res) => setBookings(res.data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-wrapper"><Spinner /></div>;

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header fade-up">
          <p className="section-eyebrow">Customer</p>
          <h1>My Bookings</h1>
          <p>Track all your vehicle rental bookings.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {bookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No bookings yet</h3>
            <p>Browse available vehicles to make your first booking.</p>
            <button className="btn btn-primary mt-16" onClick={() => navigate('/vehicles')}>
              Browse Vehicles
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bookings.map((b) => {
              const v = b.vehicle_id;
              return (
                <div
                  className="booking-card fade-up"
                  key={b._id}
                  onClick={() => navigate(`/my-bookings/${b._id}`)}
                >
                  <div className="booking-card-header">
                    <div>
                      <div className="booking-vehicle-name">
                        {v ? `${v.make} ${v.model} (${v.year})` : 'Vehicle'}
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>
                        📍 {v?.city || '—'}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>

                  <div className="booking-meta">
                    <div className="booking-meta-item">
                      <strong>Pick-up</strong> {fmt(b.start_date)}
                    </div>
                    <div className="booking-meta-item">
                      <strong>Return</strong> {fmt(b.end_date)}
                    </div>
                    <div className="booking-meta-item">
                      <strong>Total</strong> PKR {Number(b.total_price).toLocaleString('en-PK')}
                    </div>
                    <div className="booking-meta-item">
                      <strong>Payment</strong> {b.payment_method}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;
