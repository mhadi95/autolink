import { useState, useEffect, useCallback } from 'react';
import { getVehicles } from '../api/api';
import VehicleCard from '../components/VehicleCard';
import Spinner from '../components/Spinner';

const VEHICLE_TYPES = ['', 'Sedan', 'SUV', 'Hatchback', 'Truck', 'Van', 'Coupe', 'Convertible', 'Other'];
const TRANSMISSIONS = ['', 'Automatic', 'Manual'];
const CITIES = ['', 'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Faisalabad', 'Multan'];

const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [page, setPage]         = useState(1);
  const limit = 12;

  const [filters, setFilters] = useState({
    city: '', type: '', transmission: '', min_price: '', max_price: '',
  });
  const [applied, setApplied] = useState(filters);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getVehicles({ ...applied, page, limit });
      setVehicles(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applied, page]);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((f) => ({ ...f, [name]: value }));
  };

  const applyFilters = () => { setApplied(filters); setPage(1); };

  const clearFilters = () => {
    const empty = { city: '', type: '', transmission: '', min_price: '', max_price: '' };
    setFilters(empty);
    setApplied(empty);
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header fade-up">
          <p className="section-eyebrow">Browse</p>
          <h1>Available Vehicles</h1>
          <p>Find the perfect rental from our verified dealers across Pakistan.</p>
        </div>

        <div className="vehicles-layout">
          {/* Sidebar Filters */}
          <aside className="filters-sidebar fade-up">
            <p className="filters-title">Filters</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">City</label>
                <select className="form-select" name="city" value={filters.city} onChange={handleFilterChange}>
                  {CITIES.map((c) => <option key={c} value={c}>{c || 'All Cities'}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Vehicle Type</label>
                <select className="form-select" name="type" value={filters.type} onChange={handleFilterChange}>
                  {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t || 'All Types'}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Transmission</label>
                <select className="form-select" name="transmission" value={filters.transmission} onChange={handleFilterChange}>
                  {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t || 'Any'}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Min Price (PKR/day)</label>
                <input
                  className="form-input"
                  type="number"
                  name="min_price"
                  placeholder="e.g. 2000"
                  value={filters.min_price}
                  onChange={handleFilterChange}
                  min="0"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Max Price (PKR/day)</label>
                <input
                  className="form-input"
                  type="number"
                  name="max_price"
                  placeholder="e.g. 15000"
                  value={filters.max_price}
                  onChange={handleFilterChange}
                  min="0"
                />
              </div>

              <button className="btn btn-primary btn-full" onClick={applyFilters}>
                Apply Filters
              </button>
              <button className="btn btn-ghost btn-full" onClick={clearFilters}>
                Clear All
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main>
            <div className="vehicles-header">
              <p className="vehicles-count">
                {loading ? '…' : `${total} vehicle${total !== 1 ? 's' : ''} found`}
              </p>
            </div>

            {loading ? (
              <Spinner />
            ) : error ? (
              <div className="alert alert-error">{error}</div>
            ) : vehicles.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🚗</div>
                <h3>No vehicles found</h3>
                <p>Try adjusting your filters</p>
              </div>
            ) : (
              <div className="vehicles-grid">
                {vehicles.map((v) => <VehicleCard key={v._id} vehicle={v} />)}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && arr[idx - 1] !== p - 1) acc.push('…');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) =>
                    p === '…' ? (
                      <span key={`ellipsis-${i}`} style={{ color: 'var(--text-3)', padding: '0 4px' }}>…</span>
                    ) : (
                      <button
                        key={p}
                        className={`page-btn ${p === page ? 'active' : ''}`}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                    )
                  )}
                <button
                  className="page-btn"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  ›
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default VehiclesPage;
