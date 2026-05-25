const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const getToken = () => localStorage.getItem('autolink_token');

const apiFetch = async (path, options = {}) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
};

// ── Auth ────────────────────────────────────────────────────────
export const register = (body) =>
  apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) });

export const login = (body) =>
  apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(body) });

// ── Users ───────────────────────────────────────────────────────
export const getMe = () => apiFetch('/users/me');

export const updateMe = (body) =>
  apiFetch('/users/me', { method: 'PUT', body: JSON.stringify(body) });

export const changePassword = (body) =>
  apiFetch('/users/me/change-password', { method: 'PATCH', body: JSON.stringify(body) });

// ── Vehicles ────────────────────────────────────────────────────
export const getVehicles = (params = {}) => {
  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  );
  return apiFetch(`/vehicles?${new URLSearchParams(cleaned)}`);
};

export const getVehicleById = (id) => apiFetch(`/vehicles/${id}`);

export const createVehicle = (body) =>
  apiFetch('/vehicles', { method: 'POST', body: JSON.stringify(body) });

export const updateVehicle = (id, body) =>
  apiFetch(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteVehicle = (id) =>
  apiFetch(`/vehicles/${id}`, { method: 'DELETE' });

// ── Bookings ────────────────────────────────────────────────────
export const createBooking = (body) =>
  apiFetch('/bookings', { method: 'POST', body: JSON.stringify(body) });

export const getBookings = () => apiFetch('/bookings');

export const getBookingById = (id) => apiFetch(`/bookings/${id}`);

export const updateBookingStatus = (id, status) =>
  apiFetch(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const cancelBooking = (id, reason = '') =>
  apiFetch(`/bookings/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ reason }) });

// ── Reviews ─────────────────────────────────────────────────────
export const getVehicleReviews = (vehicleId, params = {}) =>
  apiFetch(`/reviews/vehicle/${vehicleId}?${new URLSearchParams(params)}`);

export const createReview = (body) =>
  apiFetch('/reviews', { method: 'POST', body: JSON.stringify(body) });

export const deleteReview = (id) =>
  apiFetch(`/reviews/${id}`, { method: 'DELETE' });
