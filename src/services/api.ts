import { api } from '../boot/axios'

// Generic API service functions that work with Laravel backend
export class ApiService {
  static async get<T>(endpoint: string, params?: any): Promise<T> {
    const response = await api.get(endpoint, { params })
    return response.data
  }

  static async post<T>(endpoint: string, data: any): Promise<T> {
    const response = await api.post(endpoint, data)
    return response.data
  }

  static async put<T>(endpoint: string, data: any): Promise<T> {
    const response = await api.put(endpoint, data)
    return response.data
  }

  static async delete<T>(endpoint: string): Promise<T> {
    const response = await api.delete(endpoint)
    return response.data
  }
}

// Authentication API
export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    ApiService.post('/auth/login', credentials),
  
  logout: () =>
    ApiService.post('/auth/logout', {}),
  
  getUser: () =>
    ApiService.get('/auth/user'),
  
  refreshToken: () =>
    ApiService.post('/auth/refresh', {})
}

// User Profile API
export const userApi = {
  updateProfile: (data: any) =>
    ApiService.put('/user/profile', data),
  
  changePassword: (data: { current_password: string; new_password: string }) =>
    ApiService.put('/user/password', data),
  
  updateSettings: (data: any) =>
    ApiService.put('/user/settings', data),
  
  deleteAccount: () =>
    ApiService.delete('/user/account')
}

// Calls API
export const callsApi = {
  getAll: (params?: any) =>
    ApiService.get('/calls', params),
  
  getById: (id: number) =>
    ApiService.get(`/calls/${id}`),
  
  create: (data: any) =>
    ApiService.post('/calls', data),
  
  update: (id: number, data: any) =>
    ApiService.put(`/calls/${id}`, data),
  
  delete: (id: number) =>
    ApiService.delete(`/calls/${id}`)
}

// Quotes API
export const quotesApi = {
  getAll: (params?: any) =>
    ApiService.get('/quotes', params),
  
  getById: (id: number) =>
    ApiService.get(`/quotes/${id}`),
  
  create: (data: any) =>
    ApiService.post('/quotes', data),
  
  update: (id: number, data: any) =>
    ApiService.put(`/quotes/${id}`, data),
  
  delete: (id: number) =>
    ApiService.delete(`/quotes/${id}`),
  
  generatePDF: (id: number) =>
    ApiService.get(`/quotes/${id}/pdf`, { responseType: 'blob' }),
  
  sendEmail: (id: number, emailData: any) =>
    ApiService.post(`/quotes/${id}/send-email`, emailData)
}

// Clients API
export const clientsApi = {
  getAll: (params?: any) =>
    ApiService.get('/clients', params),
  
  getById: (id: number) =>
    ApiService.get(`/clients/${id}`),
  
  create: (data: any) =>
    ApiService.post('/clients', data),
  
  update: (id: number, data: any) =>
    ApiService.put(`/clients/${id}`, data),
  
  delete: (id: number) =>
    ApiService.delete(`/clients/${id}`)
}

// Suppliers API
export const suppliersApi = {
  getAll: (params?: any) =>
    ApiService.get('/suppliers', params),
  
  getById: (id: number) =>
    ApiService.get(`/suppliers/${id}`),
  
  create: (data: any) =>
    ApiService.post('/suppliers', data),
  
  update: (id: number, data: any) =>
    ApiService.put(`/suppliers/${id}`, data),
  
  delete: (id: number) =>
    ApiService.delete(`/suppliers/${id}`)
}

// Transporters API
export const transportersApi = {
  getAll: (params?: any) =>
    ApiService.get('/transporters', params),
  
  getById: (id: number) =>
    ApiService.get(`/transporters/${id}`),
  
  create: (data: any) =>
    ApiService.post('/transporters', data),
  
  update: (id: number, data: any) =>
    ApiService.put(`/transporters/${id}`, data),
  
  delete: (id: number) =>
    ApiService.delete(`/transporters/${id}`)
}

// Reports API
export const reportsApi = {
  getDashboardStats: () =>
    ApiService.get('/reports/dashboard'),
  
  getSalesReport: (params: any) =>
    ApiService.get('/reports/sales', params),
  
  getClientReport: (params: any) =>
    ApiService.get('/reports/clients', params),
  
  getPerformanceReport: (params: any) =>
    ApiService.get('/reports/performance', params),
  
  exportReport: (type: string, params: any) =>
    ApiService.get(`/reports/export/${type}`, { ...params, responseType: 'blob' })
}