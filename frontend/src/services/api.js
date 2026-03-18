import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
}

// Campaign endpoints
export const campaignAPI = {
  getAll: () => api.get('/campaigns/'),
  getById: (id) => api.get(`/campaigns/${id}`),
  create: (formData) => api.post('/campaigns/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, formData) => api.put(`/campaigns/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/campaigns/${id}`),
  getMyCampaigns: () => api.get('/campaigns/ngo/my-campaigns'),
}

// Donation endpoints
export const donationAPI = {
  createCheckoutSession: (data) => api.post('/donations/create-checkout-session', data),
  getMyDonations: () => api.get('/donations/'),
  getById: (id) => api.get(`/donations/${id}`),
  getCampaignDonations: (id) => api.get(`/donations/campaign/${id}/all`),
}

export default api
