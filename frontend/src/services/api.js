import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// Camps
export const campAPI = {
  getAll: (status) => api.get('/camps', { params: status ? { status } : {} }),
  getActive: () => api.get('/camps/active'),
  getById: (id) => api.get(`/camps/${id}`),
  create: (data) => api.post('/camps', data),
  update: (id, data) => api.put(`/camps/${id}`, data),
  updateStatus: (id, status) => api.patch(`/camps/${id}/status`, null, { params: { status } }),
  updateOccupancy: (id, occupancy) => api.patch(`/camps/${id}/occupancy`, null, { params: { occupancy } }),
  delete: (id) => api.delete(`/camps/${id}`),
  getByCoordinator: (id) => api.get(`/camps/coordinator/${id}`),
};

// Inventory
export const inventoryAPI = {
  getByCamp: (campId) => api.get(`/inventory/camp/${campId}`),
  getLowStock: (campId) => api.get(`/inventory/camp/${campId}/low-stock`),
  getAllLowStock: () => api.get('/inventory/low-stock'),
  addOrUpdate: (campId, data) => api.post(`/inventory/camp/${campId}`, data),
  setQuantity: (campId, itemId, quantity) => api.patch(`/inventory/camp/${campId}/item/${itemId}`, null, { params: { quantity } }),
  remove: (campId, itemId) => api.delete(`/inventory/camp/${campId}/item/${itemId}`),
};

// Requests
export const requestAPI = {
  getAllActive: () => api.get('/requests/active'),
  getById: (id) => api.get(`/requests/${id}`),
  getByCamp: (campId) => api.get(`/requests/camp/${campId}`),
  getActiveByCamp: (campId) => api.get(`/requests/camp/${campId}/active`),
  getByUrgency: (level) => api.get(`/requests/urgency/${level}`),
  create: (campId, data) => api.post(`/requests/camp/${campId}`, data),
  fulfill: (id, data) => api.post(`/requests/${id}/fulfill`, data),
  cancel: (id) => api.post(`/requests/${id}/cancel`),
};

// Donations
export const donationAPI = {
  getAll: () => api.get('/donations'),
  getByCamp: (campId) => api.get(`/donations/camp/${campId}`),
  getMy: () => api.get('/donations/my'),
  create: (data) => api.post('/donations', data),
  updateStatus: (id, status) => api.patch(`/donations/${id}/status`, null, { params: { status } }),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getPublicStats: () => api.get('/dashboard/public'),
};

// Users
export const userAPI = {
  getAll: () => api.get('/users'),
  getByRole: (role) => api.get(`/users/role/${role}`),
  getById: (id) => api.get(`/users/${id}`),
  getMe: () => api.get('/users/me'),
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
};

export default api;
