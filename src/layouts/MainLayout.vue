<template>
  <q-layout view="hHh lpr fFf" class="corporate-layout">
    <!-- Header -->
    <q-header elevated class="corporate-header">
      <q-toolbar class="q-py-xs">
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          size="sm"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title class="row items-center">
          <span class="text-weight-medium">Prospects</span>
        </q-toolbar-title>

        <div class="row items-center q-gutter-sm">
          <q-btn
            v-if="user"
            flat
            :label="user.name"
            icon-right="person"
            size="sm"
            dense
          >
            <q-menu>
              <q-list style="min-width: 200px">
                <q-item-label header>
                  {{ user.name }}
                  <div class="text-caption text-grey-6">{{ user.email }}</div>
                  <q-chip 
                    :color="getRoleColor(user.role)" 
                    text-color="white" 
                    size="sm"
                    class="q-mt-xs"
                  >
                    {{ getRoleLabel(user.role) }}
                  </q-chip>
                </q-item-label>
                <q-separator />
                <q-item clickable v-close-popup @click="router.push('/profile')">
                  <q-item-section avatar>
                    <q-icon name="person" />
                  </q-item-section>
                  <q-item-section>Profile</q-item-section>
                </q-item>
                <q-separator />
                <q-item clickable v-close-popup @click="handleLogout">
                  <q-item-section avatar>
                    <q-icon name="logout" />
                  </q-item-section>
                  <q-item-section>Logout</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <!-- Left Sidebar -->
    <q-drawer
      v-model="leftDrawerOpen"
      bordered
      class="corporate-drawer"
      :width="200"
      overlay
      behavior="mobile"
    >
      <q-list padding>
        <q-item-label header class="text-grey-8">
          Navigation
        </q-item-label>
        
        <NavigationButton
          icon="dashboard"
          label="Dashboard"
          to="/dashboard"
          @click="closeDrawer"
        />
        
        <NavigationButton
          icon="call"
          label="Calls"
          to="/calls"
          @click="closeDrawer"
        />
        
        <NavigationButton
          icon="receipt"
          label="Quotes"
          to="/quotes"
          @click="closeDrawer"
        />
        
        <NavigationButton
          icon="bar_chart"
          label="Reporting"
          to="/reporting"
          @click="closeDrawer"
        />
        
        <NavigationButton
          icon="settings"
          label="Settings"
          to="/settings"
          @click="closeDrawer"
        />
      </q-list>
    </q-drawer>

    <!-- Main Content -->
    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- Footer -->
    <q-footer class="corporate-footer">
      <q-toolbar class="progress-footer">
        <q-toolbar-title class="text-caption">
          <div class="row items-center q-gutter-sm">
            <q-icon name="info" size="xs" />
            <span>{{ statusMessage }}</span>
            <q-spinner v-if="isLoading" size="xs" />
          </div>
        </q-toolbar-title>
        
        <div class="text-caption">
          {{ new Date().toLocaleString() }}
        </div>
      </q-toolbar>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavigationButton from '../components/NavigationButton.vue'

const router = useRouter()

const leftDrawerOpen = ref(false)
const statusMessage = ref('Ready')
const isLoading = ref(false)
const user = ref<any>(null)

// Simple user check
function checkUser() {
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      user.value = JSON.parse(userData)
    } catch (e) {
      user.value = null
    }
  } else {
    user.value = null
  }
}

// Initialize on mount
onMounted(() => {
  checkUser()
  
  // Update status message based on route changes
  router.afterEach((to) => {
    statusMessage.value = `Navigated to ${to.name || to.path}`
  })
})

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function closeDrawer() {
  leftDrawerOpen.value = false
}

async function handleLogout() {
  isLoading.value = true
  statusMessage.value = 'Logging out...'
  
  // Clear localStorage and user
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user_data')
  user.value = null
  
  isLoading.value = false
  statusMessage.value = 'Logged out'
  
  router.push('/login')
}

function getRoleColor(role: string): string {
  switch (role) {
    case 'app_admin':
      return 'red'
    case 'company_admin':
      return 'orange'
    case 'branch_user':
      return 'blue'
    default:
      return 'grey'
  }
}

function getRoleLabel(role: string): string {
  switch (role) {
    case 'app_admin':
      return 'System Admin'
    case 'company_admin':
      return 'Company Admin'
    case 'branch_user':
      return 'Branch User'
    default:
      return 'User'
  }
}
</script>