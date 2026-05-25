import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle, getVehicleById } from '../api/api';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

const TYPES = ['Sedan', 'SUV', 'Hatchback', 'Truck', 'Van', 'Coupe', 'Convertible', 'Other'];
const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Faisalabad', 'Multan', 'Sialkot', 'Hyderabad'];
const FUELS  = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG'];
const COLORS = ['White', 'Black', 'Silver', 'Grey', 'Blue', 'Red', 'Other'];

const emptyForm = {
  make: '', model: '', year: new Date().getFullYear(), type: 'Sedan',
  transmission: 'Automatic', fuel_type: 'Petrol', color: 'White',
  city: 'Karachi', daily_rate: '', description: '', image_url: '', is_available: true,
};

/* ── Vehicle Form (Add / Edit) ───────────────────────────────────── */
export const VehicleFormPage = () => {
  const { id }   = useParams();
  const navigate = useNavigate();
  const isEdit   = Boolean(id);

  const [form, setForm]       = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (!isEdit) return;
    getVehicleById(id)
      .then((res) => setForm({ ...emptyForm, ...res.data }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.make || !form.model || !form.daily_rate || !form.city) {
      setError('Please fill in all required fields.');
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await updateVehicle(id, form);
      } else {
        await createVehicle(form);
      }
      navigate('/dealer/vehicles');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-wrapper"><Spinner /></div>;

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header fade-up">
          <p className="section-eyebrow">Dealer</p>
          <h1>{isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}</h1>
          <p>{isEdit ? 'Update your vehicle listing details.' : 'List a new vehicle for rental.'}</p>
        </div>

        <div style={{ maxWidth: 720 }}>
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="card fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Basic Info */}
            <h4>Basic Information</h4>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Make *</label>
                <input className="form-input" name="make" value={form.make} onChange={handleChange} placeholder="Toyota" />
              </div>
              <div className="form-group">
                <label className="form-label">Model *</label>
                <input className="form-input" name="model" value={form.model} onChange={handleChange} placeholder="Corolla" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Year *</label>
                <input className="form-input" type="number" name="year" value={form.year} onChange={handleChange}
                  min="1990" max={new Date().getFullYear() + 1} />
              </div>
              <div className="form-group">
                <label className="form-label">Vehicle Type *</label>
                <select className="form-select" name="type" value={form.type} onChange={handleChange}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="divider" />

            {/* Specs */}
            <h4>Specifications</h4>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Transmission</label>
                <select className="form-select" name="transmission" value={form.transmission} onChange={handleChange}>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Fuel Type</label>
                <select className="form-select" name="fuel_type" value={form.fuel_type} onChange={handleChange}>
                  {FUELS.map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Color</label>
                <select className="form-select" name="color" value={form.color} onChange={handleChange}>
                  {COLORS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">City *</label>
                <select className="form-select" name="city" value={form.city} onChange={handleChange}>
                  {CITIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="divider" />

            {/* Pricing */}
            <h4>Pricing & Availability</h4>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Daily Rate (PKR) *</label>
                <input className="form-input" type="number" name="daily_rate" value={form.daily_rate}
                  onChange={handleChange} placeholder="e.g. 5000" min="1" />
              </div>
              <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                <label className="form-label" style={{ marginBottom: 14 }}>Availability</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input type="checkbox" name="is_available" checked={form.is_available} onChange={handleChange}
                    style={{ accentColor: 'var(--gold)', width: 16, height: 16 }} />
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
                    Available for booking
                  </span>
                </label>
              </div>
            </div>

            <div className="divider" />

            {/* Extra */}
            <h4>Additional Details</h4>
            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input className="form-input" name="image_url" value={form.image_url} onChange={handleChange}
                placeholder="https://example.com/car.jpg" />
            </div>
            {form.image_url && (
              <img src={form.image_url} alt="preview" style={{
                width: '100%', maxHeight: 200, objectFit: 'cover',
                borderRadius: 'var(--radius)', border: '1px solid var(--border)',
              }} onError={(e) => { e.target.style.display = 'none'; }} />
            )}
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" name="description" value={form.description}
                onChange={handleChange} placeholder="Describe your vehicle…" rows={4} />
            </div>

            <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
              <button className="btn btn-primary btn-lg" type="submit" disabled={saving}>
                {saving ? <><div className="spinner spinner-sm" /> Saving…</> : isEdit ? 'Save Changes' : 'List Vehicle →'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/dealer/vehicles')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ── Vehicle List Page ───────────────────────────────────────────── */
const DealerVehiclesPage = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    setLoading(true);
    getVehicles()
      .then((res) => setVehicles(res.data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await deleteVehicle(id);
      setVehicles((v) => v.filter((x) => x._id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header fade-up">
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p className="section-eyebrow">Dealer</p>
              <h1>My Vehicles</h1>
              <p>Manage your vehicle listings.</p>
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/dealer/vehicles/new')}>
              + Add Vehicle
            </button>
          </div>
        </div>

        {loading ? <Spinner /> : error ? (
          <div className="alert alert-error">{error}</div>
        ) : vehicles.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🚗</div>
            <h3>No vehicles listed yet</h3>
            <p>Add your first vehicle to start receiving bookings.</p>
            <button className="btn btn-primary mt-16" onClick={() => navigate('/dealer/vehicles/new')}>
              + Add Your First Vehicle
            </button>
          </div>
        ) : (
          <div className="table-wrap fade-up">
            <table>
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>City</th>
                  <th>Daily Rate</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v._id}>
                    <td className="td-main">{v.make} {v.model} ({v.year})</td>
                    <td>{v.type}</td>
                    <td>{v.city}</td>
                    <td style={{ color: 'var(--gold)', fontWeight: 500 }}>
                      PKR {Number(v.daily_rate).toLocaleString('en-PK')}
                    </td>
                    <td>
                      <StatusBadge status={v.is_available ? 'available' : 'unavailable'} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate(`/vehicles/${v._id}`)}
                        >
                          View
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate(`/dealer/vehicles/${v._id}/edit`)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(v._id)}
                          disabled={deleting === v._id}
                        >
                          {deleting === v._id ? '…' : 'Delete'}
                        </button>
                      </div>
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

export default DealerVehiclesPage;
