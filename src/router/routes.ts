import { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  // Login route
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/LoginPage.vue'),
    meta: { requiresAuth: false }
  },
  
  // Main application routes
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { 
        path: '', 
        redirect: '/dashboard'
      },
      { 
        path: 'dashboard', 
        name: 'Dashboard',
        component: () => import('../pages/DashboardPage.vue') 
      },
      { 
        path: 'calls', 
        name: 'Calls',
        component: () => import('../pages/CallsPage.vue') 
      },
      { 
        path: 'quotes', 
        name: 'Quotes',
        component: () => import('../pages/QuotesPage.vue') 
      },
      { 
        path: 'reporting', 
        name: 'Reporting',
        component: () => import('../pages/ReportingPage.vue') 
      },
      { 
        path: 'profile', 
        name: 'Profile',
        component: () => import('../pages/ProfilePage.vue') 
      },
      { 
        path: 'settings', 
        name: 'Settings',
        component: () => import('../pages/SettingsPage.vue'),
        children: [
          {
            path: 'clients',
            name: 'Clients',
            component: () => import('../components/settings/ClientsManager.vue')
          },
          {
            path: 'suppliers',
            name: 'Suppliers',
            component: () => import('../components/settings/SuppliersManager.vue')
          },
          {
            path: 'transporters',
            name: 'Transporters',
            component: () => import('../components/settings/TransportersManager.vue')
          },
          {
            path: 'companies',
            name: 'Companies',
            component: () => import('../components/settings/CompanyManager.vue'),
            meta: { requiresRole: 'app_admin' }
          },
          {
            path: 'users',
            name: 'Users',
            component: () => import('../components/settings/UserManager.vue'),
            meta: { requiresRole: 'app_admin' }
          },
          {
            path: 'company-branches',
            name: 'CompanyBranches',
            component: () => import('../components/settings/CompanyBranchManager.vue'),
            meta: { requiresRole: 'company_admin' }
          },
          {
            path: 'company-users',
            name: 'CompanyUsers',
            component: () => import('../components/settings/CompanyUserManager.vue'),
            meta: { requiresRole: 'company_admin' }
          },
          {
            path: 'general',
            name: 'GeneralSettings',
            component: () => import('../components/settings/GeneralSettings.vue')
          },
          {
            path: 'interest-levels',
            name: 'InterestLevels',
            component: () => import('../components/settings/InterestLevelsManager.vue')
          },
          {
            path: 'client-moods',
            name: 'ClientMoods',
            component: () => import('../components/settings/ClientMoodsManager.vue')
          },
          {
            path: 'client-satisfaction-levels',
            name: 'ClientSatisfactionLevels',
            component: () => import('../components/settings/ClientSatisfactionLevelsManager.vue')
          },
          {
            path: 'potential-values',
            name: 'PotentialValues',
            component: () => import('../components/settings/PotentialValuesManager.vue')
          },
          {
            path: 'profile',
            name: 'UserProfile',
            component: () => import('../components/settings/UserProfile.vue')
          }
        ]
      }
    ]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('../pages/ErrorNotFound.vue'),
  },
]

export default routes