import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getVehicleById, getVehicleReviews, createBooking } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import StarRating from '../components/StarRating';
import StatusBadge from '../components/StatusBadge';

const today = () => new Date().toISOString().split('T')[0];
const addDays = (d, n) => {
  const dt = new Date(d);
  dt.setDate(dt.getDate() + n);
  return dt.toISOString().split('T')[0];
};
const diffDays = (a, b) => Math.max(1, Math.ceil((new Date(b) - new Date(a)) / 86400000));

const VehicleDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isCustomer } = useAuth();

  const [vehicle, setVehicle]   = useState(null);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  const [booking, setBooking]   = useState({ start_date: today(), end_date: addDays(today(), 1), payment_method: 'Cash' });
  const [bkLoading, setBkLoading] = useState(false);
  const [bkError, setBkError]   = useState('');
  const [bkSuccess, setBkSuccess] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [vRes, rRes] = await Promise.all([
          getVehicleById(id),
          getVehicleReviews(id, { limit: 10 }),
        ]);
        setVehicle(vRes.data);
        setReviews(rRes.data || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleBookingChange = (e) => {
    setBkError('');
    setBkSuccess('');
    setBooking((b) => ({ ...b, [e.target.name]: e.target.value }));
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login', { state: { from: { pathname: `/vehicles/${id}` } } }); return; }

    const days = diffDays(booking.start_date, booking.end_date);
    if (days < 1) { setBkError('End date must be after start date.'); return; }

    setBkLoading(true);
    setBkError('');
    try {
      await createBooking({ vehicle_id: id, ...booking });
      setBkSuccess('Booking submitted! The dealer will confirm shortly.');
      navigate('/my-bookings');
    } catch (err) {
      setBkError(err.message);
    } finally {
      setBkLoading(false);
    }
  };

  if (loading) return <div className="page-wrapper"><Spinner /></div>;
  if (error)   return <div className="page-wrapper"><div className="container"><div className="alert alert-error mt-24">{error}</div></div></div>;
  if (!vehicle) return null;

  const {
    make, model, year, type, transmission, city, daily_rate,
    description, image_url, is_available, average_rating,
    total_reviews, dealer_id: dealer,
  } = vehicle;

  const days       = diffDays(booking.start_date, booking.end_date);
  const totalPrice = days * daily_rate;

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Breadcrumb */}
        <div style={{ padding: '24px 0 0', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--text-3)' }}>
          <Link to="/vehicles" style={{ color: 'var(--text-3)' }}>Vehicles</Link>
          <span>›</span>
          <span>{make} {model}</span>
        </div>

        <div className="vehicle-detail-layout" style={{ marginTop: 24 }}>
          {/* Left: Vehicle Info */}
          <div>
            <div className="vehicle-image-hero">
              {image_url
                ? <img src={image_url} alt={`${make} ${model}`} />
                : <span className="no-img-lg">🚗</span>
              }
            </div>

            <div className="flex-between mb-16">
              <div>
                <p style={{ fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: 4 }}>
                  {type} · {year}
                </p>
                <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>{make} {model}</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <StarRating value={average_rating} />
                  {total_reviews > 0 && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>{total_reviews} review{total_reviews !== 1 ? 's' : ''}</span>
                  )}
                </div>
              </div>
              <StatusBadge status={is_available ? 'available' : 'unavailable'} />
            </div>

            {/* Specs */}
            <div className="vehicle-specs-grid mb-24">
              {[
                ['City',        city],
                ['Transmission', transmission],
                ['Type',        type],
                ['Year',        year],
              ].map(([label, val]) => (
                <div className="spec-item" key={label}>
                  <div className="spec-label">{label}</div>
                  <div className="spec-value">{val}</div>
                </div>
              ))}
            </div>

            {description && (
              <div className="card mb-24">
                <h4 style={{ marginBottom: 10 }}>About this vehicle</h4>
                <p>{description}</p>
              </div>
            )}

            {/* Dealer Info */}
            {dealer && (
              <div className="card mb-32">
                <h4 style={{ marginBottom: 14 }}>Listed by</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="user-avatar" style={{ width: 44, height: 44, fontSize: '1rem' }}>
                    {dealer.full_name?.[0]?.toUpperCase() || 'D'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, color: 'var(--text)' }}>{dealer.full_name}</div>
                    {dealer.phone_number && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>📞 {dealer.phone_number}</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Reviews */}
            <div>
              <h3 style={{ marginBottom: 20 }}>Reviews{total_reviews > 0 ? ` (${total_reviews})` : ''}</h3>
              {reviews.length === 0 ? (
                <div className="empty-state" style={{ padding: '40px 0' }}>
                  <div className="empty-icon">💬</div>
                  <h3>No reviews yet</h3>
                  <p>Be the first to review after your rental.</p>
                </div>
              ) : (
                reviews.map((r) => (
                  <div className="review-item" key={r._id}>
                    <div className="review-header">
                      <div>
                        <span className="reviewer-name">{r.customer_id?.full_name || 'Customer'}</span>
                        <div style={{ marginTop: 4 }}>
                          <StarRating value={r.rating} />
                        </div>
                      </div>
                      <span className="review-date">
                        {new Date(r.created_at).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    {r.comment && <p className="review-comment" style={{ marginTop: 8 }}>{r.comment}</p>}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Booking Sidebar */}
          <div className="booking-sidebar">
            <div className="card">
              <div className="price-display">
                <span className="amount">{Number(daily_rate).toLocaleString('en-PK')}</span>
                <span className="unit">PKR / day</span>
              </div>

              {!is_available ? (
                <div className="alert alert-info">This vehicle is currently unavailable for booking.</div>
              ) : !isAuthenticated ? (
                <div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', marginBottom: 16 }}>
                    Sign in to book this vehicle.
                  </p>
                  <Link to="/login" className="btn btn-primary btn-full">Sign In to Book</Link>
                </div>
              ) : !isCustomer ? (
                <div className="alert alert-info">Only customers can make bookings.</div>
              ) : (
                <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {bkError   && <div className="alert alert-error">{bkError}</div>}
                  {bkSuccess && <div className="alert alert-success">{bkSuccess}</div>}

                  <div className="form-group">
                    <label className="form-label">Pick-up Date</label>
                    <input
                      className="form-input"
                      type="date"
                      name="start_date"
                      min={today()}
                      value={booking.start_date}
                      onChange={handleBookingChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Return Date</label>
                    <input
                      className="form-input"
                      type="date"
                      name="end_date"
                      min={addDays(booking.start_date, 1)}
                      value={booking.end_date}
                      onChange={handleBookingChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Payment Method</label>
                    <select
                      className="form-select"
                      name="payment_method"
                      value={booking.payment_method}
                      onChange={handleBookingChange}
                    >
                      <option value="Cash">Cash</option>
                      <option value="EasyPaisa">EasyPaisa</option>
                      <option value="JazzCash">JazzCash</option>
                    </select>
                  </div>

                  <div className="divider" style={{ margin: '4px 0' }} />

                  <div className="total-line">
                    <span>PKR {Number(daily_rate).toLocaleString()} × {days} day{days !== 1 ? 's' : ''}</span>
                    <span>{Number(daily_rate * days).toLocaleString('en-PK')}</span>
                  </div>
                  <div className="total-line final">
                    <span>Total</span>
                    <span className="val">PKR {Number(totalPrice).toLocaleString('en-PK')}</span>
                  </div>

                  <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={bkLoading}>
                    {bkLoading ? <><div className="spinner spinner-sm" /> Booking…</> : 'Request Booking →'}
                  </button>

                  <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', textAlign: 'center' }}>
                    No payment charged now. Dealer confirms first.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleDetailPage;
