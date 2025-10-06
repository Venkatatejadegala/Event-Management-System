import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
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
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  setAuthToken: (token: string | null) => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    } else {
      delete api.defaults.headers.common['Authorization']
    }
  },

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (data: any) =>
    api.post('/auth/register', data),

  getCurrentUser: () =>
    api.get('/auth/me'),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),

  logout: () =>
    api.post('/auth/logout'),

  updateProfile: (userId: number, data: any) =>
    api.put(`/users/${userId}`, data),
}

// Events API
export const eventsAPI = {
  getEvents: (params?: any) =>
    api.get('/events', { params }),

  getEvent: (id: number) =>
    api.get(`/events/${id}`),

  createEvent: (data: any) =>
    api.post('/events', data),

  updateEvent: (id: number, data: any) =>
    api.put(`/events/${id}`, data),

  deleteEvent: (id: number) =>
    api.delete(`/events/${id}`),

  registerForEvent: (eventId: number) =>
    api.post(`/events/${eventId}/register`),

  unregisterFromEvent: (eventId: number) =>
    api.delete(`/events/${eventId}/register`),

  getEventQRCode: (id: number) =>
    api.get(`/events/${id}/qr-code`),
}

// Users API
export const usersAPI = {
  getUsers: (params?: any) =>
    api.get('/users', { params }),

  getUser: (id: number) =>
    api.get(`/users/${id}`),

  updateUser: (id: number, data: any) =>
    api.put(`/users/${id}`, data),

  toggleUserStatus: (id: number, isActive: boolean) =>
    api.put(`/users/${id}/status`, { is_active: isActive }),

  deleteUser: (id: number) =>
    api.delete(`/users/${id}`),

  getUserEvents: (id: number, params?: any) =>
    api.get(`/users/${id}/events`, { params }),
}

// Notices API
export const noticesAPI = {
  getNotices: (params?: any) =>
    api.get('/notices', { params }),

  getNotice: (id: number) =>
    api.get(`/notices/${id}`),

  createNotice: (data: any) =>
    api.post('/notices', data),

  updateNotice: (id: number, data: any) =>
    api.put(`/notices/${id}`, data),

  deleteNotice: (id: number) =>
    api.delete(`/notices/${id}`),
}

// Resources API
export const resourcesAPI = {
  getResources: (params?: any) =>
    api.get('/resources', { params }),

  getResource: (id: number) =>
    api.get(`/resources/${id}`),

  uploadResource: (data: FormData) =>
    api.post('/resources', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  updateResource: (id: number, data: any) =>
    api.put(`/resources/${id}`, data),

  deleteResource: (id: number) =>
    api.delete(`/resources/${id}`),

  downloadResource: (id: number) =>
    api.get(`/resources/${id}/download`, { responseType: 'blob' }),
}

// Feedback API
export const feedbackAPI = {
  getEventFeedback: (eventId: number, params?: any) =>
    api.get(`/feedback/event/${eventId}`, { params }),

  submitFeedback: (data: any) =>
    api.post('/feedback', data),

  updateFeedback: (id: number, data: any) =>
    api.put(`/feedback/${id}`, data),

  deleteFeedback: (id: number) =>
    api.delete(`/feedback/${id}`),

  getUserFeedback: (userId: number, params?: any) =>
    api.get(`/feedback/user/${userId}`, { params }),
}

// Badges API
export const badgesAPI = {
  getBadges: () =>
    api.get('/badges'),

  getBadge: (id: number) =>
    api.get(`/badges/${id}`),

  createBadge: (data: any) =>
    api.post('/badges', data),

  updateBadge: (id: number, data: any) =>
    api.put(`/badges/${id}`, data),

  deleteBadge: (id: number) =>
    api.delete(`/badges/${id}`),

  getUserBadges: (userId: number) =>
    api.get(`/badges/user/${userId}`),

  awardBadge: (badgeId: number, userId: number) =>
    api.post(`/badges/award/${badgeId}/${userId}`),
}

// Analytics API
export const analyticsAPI = {
  getDashboardData: () =>
    api.get('/analytics/dashboard'),

  getEventAnalytics: (params?: any) =>
    api.get('/analytics/events', { params }),

  getUserAnalytics: (params?: any) =>
    api.get('/analytics/users', { params }),

  exportData: (type: string, params?: any) =>
    api.get(`/analytics/export/${type}`, { params, responseType: 'blob' }),
}

// Notifications API
export const notificationsAPI = {
  getNotifications: (params?: any) =>
    api.get('/notifications', { params }),

  markAsRead: (id: number) =>
    api.put(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.put('/notifications/read-all'),

  deleteNotification: (id: number) =>
    api.delete(`/notifications/${id}`),

  clearAll: () =>
    api.delete('/notifications/clear-all'),

  sendNotification: (data: any) =>
    api.post('/notifications/send', data),

  getAdminNotifications: (params?: any) =>
    api.get('/notifications/admin', { params }),
}

export default api
