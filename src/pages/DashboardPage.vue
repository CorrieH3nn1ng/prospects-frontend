<template>
  <q-page class="main-content">
    <div class="row items-center q-mb-md">
      <div class="col">
        <div class="text-h5 text-weight-bold">Dashboard</div>
        <div v-if="user" class="text-body2 text-grey-6">
          Welcome back, {{ user.name }}
          <q-chip
            v-if="user.company"
            :label="user.company.name"
            color="primary"
            outline
            size="sm"
            class="q-ml-sm"
          />
          <q-chip
            v-if="user.branch"
            :label="user.branch.name"
            color="secondary"
            outline
            size="sm"
            class="q-ml-xs"
          />
        </div>
      </div>
    </div>
    
    <div class="row q-gutter-sm">
      <!-- Stats Cards -->
      <div class="col-6 col-md-2 col-lg-2">
        <q-card class="bg-primary text-white stats-card">
          <q-card-section class="q-pa-xs text-center">
            <div class="text-caption q-mb-xs">Total Calls</div>
            <div class="text-h5">{{ stats.totalCalls }}</div>
          </q-card-section>
        </q-card>
      </div>
      
      <div class="col-6 col-md-2 col-lg-2">
        <q-card class="bg-orange text-white stats-card">
          <q-card-section class="q-pa-xs text-center">
            <div class="text-caption q-mb-xs">Incomplete Calls</div>
            <div class="text-h5">{{ stats.incompleteCalls }}</div>
          </q-card-section>
        </q-card>
      </div>
      
      <div class="col-6 col-md-2 col-lg-2">
        <q-card class="bg-secondary text-white stats-card">
          <q-card-section class="q-pa-xs text-center">
            <div class="text-caption q-mb-xs">Active Quotes</div>
            <div class="text-h5">{{ stats.activeQuotes }}</div>
          </q-card-section>
        </q-card>
      </div>
      
      <div class="col-6 col-md-2 col-lg-2">
        <q-card class="bg-positive text-white stats-card">
          <q-card-section class="q-pa-xs text-center">
            <div class="text-caption q-mb-xs">This Month Revenue</div>
            <div class="text-h6">${{ stats.monthlyRevenue.toLocaleString() }}</div>
          </q-card-section>
        </q-card>
      </div>
      
      <div class="col-6 col-md-2 col-lg-2">
        <q-card class="bg-info text-white stats-card">
          <q-card-section class="q-pa-xs text-center">
            <div class="text-caption q-mb-xs">Active Clients</div>
            <div class="text-h5">{{ stats.activeClients }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <div class="row q-gutter-sm q-mt-md">
      <!-- Recent Activities -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section class="q-pa-md">
            <div class="text-h6 q-mb-sm">Recent Activities</div>
            <q-list separator>
              <q-item v-for="activity in recentActivities" :key="activity.id">
                <q-item-section avatar>
                  <q-avatar :color="activity.color" text-color="white" :icon="activity.icon" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ activity.title }}</q-item-label>
                  <q-item-label caption>{{ activity.description }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label caption>{{ activity.time }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>

      <!-- Quick Actions -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section class="q-pa-md">
            <div class="text-h6 q-mb-sm">Quick Actions</div>
            <div class="row q-gutter-sm">
              <q-btn
                color="primary"
                icon="add_call"
                label="New Call"
                class="col"
                @click="$router.push('/calls')"
              />
              <q-btn
                color="secondary"
                icon="receipt_long"
                label="New Quote"
                class="col"
                @click="$router.push('/quotes')"
              />
            </div>
            <div class="row q-gutter-sm q-mt-sm">
              <q-btn
                color="positive"
                icon="person_add"
                label="New Client"
                class="col"
                @click="$router.push('/settings/clients')"
              />
              <q-btn
                color="info"
                icon="analytics"
                label="View Reports"
                class="col"
                @click="$router.push('/reporting')"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { callsApi, quotesApi, clientsApi } from '../services/api'

const user = ref<any>(null)

const stats = ref({
  totalCalls: 0,
  incompleteCalls: 0,
  activeQuotes: 0,
  monthlyRevenue: 0,
  activeClients: 0
})

const recentActivities = ref([
  {
    id: 1,
    title: 'New call logged',
    description: 'Call with ABC Corp about new project',
    time: '2 hours ago',
    icon: 'call',
    color: 'primary'
  },
  {
    id: 2,
    title: 'Quote sent',
    description: 'Quote #QT-2024-001 sent to XYZ Ltd',
    time: '4 hours ago',
    icon: 'send',
    color: 'secondary'
  },
  {
    id: 3,
    title: 'New client added',
    description: 'Tech Solutions Inc added to database',
    time: '1 day ago',
    icon: 'person_add',
    color: 'positive'
  }
])

async function loadDashboardStats() {
  try {
    // Try to get real data from API
    const callsData = await callsApi.getAll()
    const quotesData = await quotesApi.getAll()
    const clientsData = await clientsApi.getAll()
    
    // Filter calls for current user's branch
    const userBranchId = user.value?.branch?.id
    const branchCalls = callsData.filter((call: any) => 
      !userBranchId || call.branch_id === userBranchId
    )
    
    // New calls (scheduled status)
    const newCalls = branchCalls.filter((call: any) => 
      call.status === 'scheduled'
    )
    
    // Incomplete calls (not completed or cancelled)
    const incompleteCalls = branchCalls.filter((call: any) => 
      call.status !== 'completed' && call.status !== 'cancelled'
    )
    
    const activeQuotes = quotesData.filter((quote: any) => 
      quote.status === 'draft' || quote.status === 'sent' || quote.status === 'pending'
    )
    
    const activeClients = clientsData.filter((client: any) => 
      client.status === 'active'
    )
    
    // Calculate monthly revenue from closed quotes
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const monthlyRevenue = quotesData
      .filter((quote: any) => {
        if (quote.status !== 'accepted') return false
        const quoteDate = new Date(quote.created_at)
        return quoteDate.getMonth() === currentMonth && quoteDate.getFullYear() === currentYear
      })
      .reduce((total: number, quote: any) => total + (quote.total_amount || 0), 0)
    
    stats.value = {
      totalCalls: newCalls.length,
      incompleteCalls: incompleteCalls.length,
      activeQuotes: activeQuotes.length,
      monthlyRevenue: monthlyRevenue,
      activeClients: activeClients.length
    }
  } catch (error) {
    console.error('API not available:', error)
    // Show zeros when API is not available instead of fake data
    stats.value = {
      totalCalls: 0,
      incompleteCalls: 0,
      activeQuotes: 0,
      monthlyRevenue: 0,
      activeClients: 0
    }
  }
}

onMounted(async () => {
  // Load user data from localStorage
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      user.value = JSON.parse(userData)
    } catch (e) {
      console.error('Error loading user data:', e)
    }
  }
  
  // Load dashboard statistics from API
  await loadDashboardStats()
})
</script>

<style scoped>
.stats-card {
  min-height: 60px;
  max-width: 200px;
  margin: 0 auto;
}

.stats-card .q-card-section {
  padding: 4px !important;
}
</style>