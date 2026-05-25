import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { isAuthenticated, role } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-grid-lines" />
        <div className="hero-content fade-up">
          <div className="hero-eyebrow">
            <span>🚗</span> Pakistan's Vehicle Rental Marketplace
          </div>
          <h1 className="hero-title">
            Drive the car<br />
            you <em>deserve</em>
          </h1>
          <p className="hero-desc">
            AutoLink connects you with trusted dealers across Pakistan.
            Browse hundreds of vehicles, book instantly, and hit the road.
          </p>
          <div className="hero-actions">
            <Link to="/vehicles" className="btn btn-primary btn-lg">
              Browse Vehicles →
            </Link>
            {!isAuthenticated ? (
              <Link to="/register" className="btn btn-outline btn-lg">
                List Your Car
              </Link>
            ) : role === 'dealer' ? (
              <Link to="/dealer/vehicles/new" className="btn btn-outline btn-lg">
                Add a Vehicle
              </Link>
            ) : (
              <Link to="/my-bookings" className="btn btn-outline btn-lg">
                My Bookings
              </Link>
            )}
          </div>
          <div className="hero-stats">
            <div>
              <div className="hero-stat-value">500+</div>
              <div className="hero-stat-label">Vehicles Listed</div>
            </div>
            <div>
              <div className="hero-stat-value">50+</div>
              <div className="hero-stat-label">Trusted Dealers</div>
            </div>
            <div>
              <div className="hero-stat-value">10+</div>
              <div className="hero-stat-label">Cities Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="text-center mb-24">
            <p className="section-eyebrow">Why AutoLink</p>
            <h2>Everything you need to<br />rent with confidence</h2>
          </div>
          <div className="grid-3">
            <div className="feature-card fade-up">
              <div className="feature-icon">🔍</div>
              <h3>Smart Search</h3>
              <p>Filter by city, vehicle type, transmission, and daily budget. Find exactly what you need in seconds.</p>
            </div>
            <div className="feature-card fade-up fade-up-delay-1">
              <div className="feature-icon">⚡</div>
              <h3>Instant Booking</h3>
              <p>Pick your dates, choose your payment method — EasyPaisa, JazzCash, or Cash — and submit your booking instantly.</p>
            </div>
            <div className="feature-card fade-up fade-up-delay-2">
              <div className="feature-icon">⭐</div>
              <h3>Verified Reviews</h3>
              <p>Read real ratings from customers who have completed rentals. Only verified renters can leave reviews.</p>
            </div>
            <div className="feature-card fade-up">
              <div className="feature-icon">🔒</div>
              <h3>Secure Payments</h3>
              <p>Your booking details are protected. Multiple payment options supported for your convenience.</p>
            </div>
            <div className="feature-card fade-up fade-up-delay-1">
              <div className="feature-icon">📊</div>
              <h3>Dealer Dashboard</h3>
              <p>Dealers get a full management suite — list vehicles, manage bookings, track revenue, and respond to reviews.</p>
            </div>
            <div className="feature-card fade-up fade-up-delay-2">
              <div className="feature-icon">📍</div>
              <h3>Multiple Cities</h3>
              <p>Available across Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, and more Pakistani cities.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="container">
          <div className="text-center mb-24" style={{ paddingBottom: 48 }}>
            <p className="section-eyebrow">How It Works</p>
            <h2>Rent a car in four steps</h2>
          </div>
          <div className="steps-grid">
            <div className="step-item">
              <div className="step-num">1</div>
              <h4>Create Account</h4>
              <p>Sign up as a Customer or Dealer in under a minute.</p>
            </div>
            <div className="step-item">
              <div className="step-num">2</div>
              <h4>Browse Listings</h4>
              <p>Filter vehicles by city, type, and price range.</p>
            </div>
            <div className="step-item">
              <div className="step-num">3</div>
              <h4>Book & Pay</h4>
              <p>Choose your dates and preferred payment method.</p>
            </div>
            <div className="step-item">
              <div className="step-num">4</div>
              <h4>Hit the Road</h4>
              <p>Get confirmed by the dealer and enjoy your drive.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-inner">
            <p className="section-eyebrow">Get Started Today</p>
            <h2 style={{ marginBottom: 16 }}>
              Ready to find your<br />perfect rental?
            </h2>
            <p style={{ marginBottom: 36 }}>
              Join thousands of customers and dealers already on AutoLink.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              {!isAuthenticated ? (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">Register as Customer</Link>
                  <Link to="/register" className="btn btn-outline btn-lg">Register as Dealer</Link>
                </>
              ) : (
                <Link to="/vehicles" className="btn btn-primary btn-lg">Browse All Vehicles →</Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-logo">Auto<span>Link</span></div>
          <p className="footer-copy">
            © {new Date().getFullYear()} AutoLink — Vehicle Rental Marketplace, Pakistan
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
