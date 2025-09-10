import { defineStore } from 'pinia'
import { api } from '../boot/axios'

interface Company {
  id: number
  name: string
  email: string
  subscription_plan: string
  status: string
}

interface Branch {
  id: number
  name: string
  code: string
  company_id: number
}

interface User {
  id: number
  name: string
  email: string
  phone?: string
  role: 'app_admin' | 'company_admin' | 'branch_user'
  status: string
  company_id?: number
  branch_id?: number
  company?: Company
  branch?: Branch
  last_login_at?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: localStorage.getItem('auth_token'),
    isAuthenticated: !!localStorage.getItem('auth_token')
  }),

  getters: {
    getUser: (state) => state.user,
    isLoggedIn: (state) => state.isAuthenticated,
    isAppAdmin: (state) => state.user?.role === 'app_admin',
    isCompanyAdmin: (state) => state.user?.role === 'company_admin',
    isBranchUser: (state) => state.user?.role === 'branch_user',
    userCompany: (state) => state.user?.company,
    userBranch: (state) => state.user?.branch
  },

  actions: {
    async login(email: string, password: string) {
      try {
        const response = await api.post('/auth/login', {
          email,
          password
        })

        const { user, access_token } = response.data

        this.user = user
        this.token = access_token
        this.isAuthenticated = true

        localStorage.setItem('auth_token', access_token)
        api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`

        return { success: true, user }
      } catch (error: any) {
        return { 
          success: false, 
          message: error.response?.data?.message || 'Login failed' 
        }
      }
    },

    async logout() {
      try {
        await api.post('/auth/logout')
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        this.user = null
        this.token = null
        this.isAuthenticated = false

        localStorage.removeItem('auth_token')
        delete api.defaults.headers.common['Authorization']
      }
    },

    async fetchUser() {
      if (!this.token) return

      try {
        const response = await api.get('/auth/me')
        this.user = response.data.user
      } catch (error) {
        console.error('Failed to fetch user:', error)
        this.logout()
      }
    },

    initializeAuth() {
      const token = localStorage.getItem('auth_token')
      if (token) {
        this.token = token
        this.isAuthenticated = true
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        this.fetchUser()
      }
    }
  }
})