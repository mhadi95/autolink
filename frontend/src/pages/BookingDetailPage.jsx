import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBookingById, cancelBooking, createReview } from '../api/api';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';

const fmt = (d) => new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });

const BookingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // Cancel
  const [cancelReason, setCancelReason] = useState('');
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError]   = useState('');
  const [showCancel, setShowCancel]     = useState(false);

  // Review
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError]   = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [showReview, setShowReview]     = useState(false);

  const load = () => {
    setLoading(true);
    getBookingById(id)
      .then((res) => setBooking(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleCancel = async () => {
    setCancelLoading(true);
    setCancelError('');
    try {
      await cancelBooking(id, cancelReason);
      load();
      setShowCancel(false);
    } catch (err) {
      setCancelError(err.message);
    } finally {
      setCancelLoading(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    setReviewError('');
    try {
      await createReview({ booking_id: id, vehicle_id: booking.vehicle_id._id, rating: reviewRating, comment: reviewComment });
      setReviewSuccess('Review submitted! Thank you.');
      setShowReview(false);
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return <div className="page-wrapper"><Spinner /></div>;
  if (error)   return <div className="page-wrapper"><div className="container"><div className="alert alert-error mt-24">{error}</div></div></div>;
  if (!booking) return null;

  const v = booking.vehicle_id;
  const canCancel  = ['Pending', 'Confirmed'].includes(booking.status);
  const canReview  = booking.status === 'Completed' && !reviewSuccess;

  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ padding: '24px 0 0', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--text-3)' }}>
          <Link to="/my-bookings" style={{ color: 'var(--text-3)' }}>← My Bookings</Link>
        </div>

        <div className="page-header fade-up">
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p className="section-eyebrow">Booking Details</p>
              <h1 style={{ fontSize: '1.8rem' }}>
                {v ? `${v.make} ${v.model}` : 'Booking'}
              </h1>
            </div>
            <StatusBadge status={booking.status} />
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 32 }}>
          {/* Booking Info */}
          <div className="card">
            <h4 style={{ marginBottom: 18 }}>Booking Information</h4>
            {[
              ['Pick-up Date',    fmt(booking.start_date)],
              ['Return Date',     fmt(booking.end_date)],
              ['Payment Method',  booking.payment_method],
              ['Total Price',     `PKR ${Number(booking.total_price).toLocaleString('en-PK')}`],
              ['Booked On',       fmt(booking.created_at)],
              booking.cancel_reason && ['Cancel Reason', booking.cancel_reason],
            ].filter(Boolean).map(([label, val]) => (
              <div key={label} className="total-line" style={{ fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-2)' }}>{label}</span>
                <span style={{ color: 'var(--text)', fontWeight: 500 }}>{val}</span>
              </div>
            ))}
          </div>

          {/* Vehicle Info */}
          <div className="card">
            <h4 style={{ marginBottom: 18 }}>Vehicle Details</h4>
            {v ? (
              <>
                {[
                  ['Vehicle',       `${v.make} ${v.model} (${v.year})`],
                  ['City',          v.city],
                  ['Daily Rate',    `PKR ${Number(v.daily_rate).toLocaleString('en-PK')}`],
                ].map(([label, val]) => (
                  <div key={label} className="total-line" style={{ fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-2)' }}>{label}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 500 }}>{val}</span>
                  </div>
                ))}
                <div style={{ marginTop: 16 }}>
                  <Link to={`/vehicles/${v._id}`} className="btn btn-outline btn-sm">
                    View Vehicle →
                  </Link>
                </div>
              </>
            ) : (
              <p style={{ color: 'var(--text-3)' }}>Vehicle info unavailable</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
          {canCancel && (
            <button className="btn btn-danger" onClick={() => setShowCancel(!showCancel)}>
              {showCancel ? 'Hide Cancel Form' : 'Cancel Booking'}
            </button>
          )}
          {canReview && (
            <button className="btn btn-primary" onClick={() => setShowReview(!showReview)}>
              {showReview ? 'Hide Review Form' : '⭐ Leave a Review'}
            </button>
          )}
        </div>

        {/* Cancel Form */}
        {showCancel && (
          <div className="card fade-up mb-24">
            <h4 style={{ marginBottom: 14 }}>Cancel Booking</h4>
            {cancelError && <div className="alert alert-error">{cancelError}</div>}
            <div className="form-group mb-16">
              <label className="form-label">Reason (optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Let the dealer know why you're cancelling…"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={3}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-danger" onClick={handleCancel} disabled={cancelLoading}>
                {cancelLoading ? 'Cancelling…' : 'Confirm Cancellation'}
              </button>
              <button className="btn btn-ghost" onClick={() => setShowCancel(false)}>Nevermind</button>
            </div>
          </div>
        )}

        {/* Review Form */}
        {showReview && (
          <div className="card fade-up mb-24">
            <h4 style={{ marginBottom: 14 }}>Leave a Review</h4>
            {reviewError   && <div className="alert alert-error">{reviewError}</div>}
            {reviewSuccess && <div className="alert alert-success">{reviewSuccess}</div>}
            <form onSubmit={handleReview} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Your Rating</label>
                <StarRating value={reviewRating} interactive onChange={setReviewRating} />
              </div>
              <div className="form-group">
                <label className="form-label">Comment (optional)</label>
                <textarea
                  className="form-textarea"
                  placeholder="How was your experience with this vehicle?"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={4}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" type="submit" disabled={reviewLoading}>
                  {reviewLoading ? 'Submitting…' : 'Submit Review'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowReview(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingDetailPage;
