import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router'

import routes from './routes'

const createHistory = 
  process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory

const Router = createRouter({
  scrollBehavior: () => ({ left: 0, top: 0 }),
  routes,
  history: createHistory(process.env.VUE_ROUTER_BASE)
})

// Navigation guard for authentication and role-based access
Router.beforeEach(async (to, from, next) => {
  // Simple localStorage check for now
  const isAuthenticated = localStorage.getItem('auth_token')
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if (to.path === '/login' && isAuthenticated) {
    next('/dashboard')
  } else if (to.meta.requiresRole) {
    // Check role-based access
    const userData = localStorage.getItem('user_data')
    if (userData) {
      try {
        const user = JSON.parse(userData)
        if (user.role !== to.meta.requiresRole) {
          // Redirect to dashboard if user doesn't have required role
          next('/dashboard')
        } else {
          next()
        }
      } catch (e) {
        next('/login')
      }
    } else {
      next('/login')
    }
  } else {
    next()
  }
})

export default Router