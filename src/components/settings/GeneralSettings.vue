<template>
  <div class="general-settings">
    <div class="text-h5 q-mb-lg">General Settings</div>
    
    <!-- Theme Settings -->
    <q-card class="q-mb-lg">
      <q-card-section>
        <div class="text-h6 q-mb-md">
          <q-icon name="palette" class="q-mr-sm" />
          Theme & Appearance
        </div>
        
        <div class="row items-center q-gutter-md">
          <div class="col-auto">
            <q-icon name="dark_mode" size="md" />
          </div>
          <div class="col">
            <div class="text-subtitle1">Dark Mode</div>
            <div class="text-caption text-grey-6">Toggle between light and dark theme</div>
          </div>
          <div class="col-auto">
            <q-toggle
              v-model="settings.darkMode"
              color="primary"
              @update:model-value="toggleDarkMode"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Currency Settings (Company Admins Only) -->
    <q-card class="q-mb-lg" v-if="isCompanyAdmin">
      <q-card-section>
        <div class="text-h6 q-mb-md">
          <q-icon name="payments" class="q-mr-sm" />
          Default Company Currency
        </div>
        <div class="text-caption text-grey-6 q-mb-md">
          This will be used as the default currency for new branches. Individual branches can override this setting.
        </div>
        
        <div class="row q-gutter-md">
          <div class="col-12 col-md-6">
            <q-select
              v-model="settings.currency"
              :options="currencyOptions"
              option-value="code"
              option-label="label"
              label="Company Default Currency"
              outlined
              emit-value
              map-options
              @update:model-value="updateCurrency"
            >
              <template v-slot:option="scope">
                <q-item v-bind="scope.itemProps">
                  <q-item-section avatar>
                    <span class="text-h6">{{ scope.opt.symbol }}</span>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ scope.opt.name }}</q-item-label>
                    <q-item-label caption>{{ scope.opt.code }}</q-item-label>
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>
          <div class="col-12 col-md-6">
            <q-input
              :model-value="formatCurrency(25000)"
              label="Currency Preview"
              outlined
              readonly
            >
              <template v-slot:prepend>
                <q-icon name="preview" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>
    </q-card>


    <!-- System Information -->
    <q-card>
      <q-card-section>
        <div class="text-h6 q-mb-md">
          <q-icon name="info" class="q-mr-sm" />
          System Information
        </div>
        
        <div class="row q-gutter-md">
          <div class="col-12 col-md-4">
            <q-item>
              <q-item-section avatar>
                <q-icon name="business" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Company</q-item-label>
                <q-item-label caption>{{ currentUser?.company?.name || 'N/A' }}</q-item-label>
              </q-item-section>
            </q-item>
          </div>
          <div class="col-12 col-md-4">
            <q-item>
              <q-item-section avatar>
                <q-icon name="admin_panel_settings" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Role</q-item-label>
                <q-item-label caption>{{ getRoleLabel(currentUser?.role) }}</q-item-label>
              </q-item-section>
            </q-item>
          </div>
          <div class="col-12 col-md-4">
            <q-item>
              <q-item-section avatar>
                <q-icon name="schedule" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Last Login</q-item-label>
                <q-item-label caption>{{ new Date().toLocaleDateString() }}</q-item-label>
              </q-item-section>
            </q-item>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

const currentUser = ref<any>(null)

const settings = ref({
  darkMode: false,
  currency: 'ZAR'
})

const currencyOptions = [
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', label: 'South African Rand (ZAR)' },
  { code: 'USD', name: 'US Dollar', symbol: '$', label: 'US Dollar (USD)' },
  { code: 'EUR', name: 'Euro', symbol: '€', label: 'Euro (EUR)' },
  { code: 'GBP', name: 'British Pound', symbol: '£', label: 'British Pound (GBP)' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', label: 'Australian Dollar (AUD)' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', label: 'Canadian Dollar (CAD)' }
]


const isCompanyAdmin = computed(() => {
  return currentUser.value?.role === 'company_admin'
})


onMounted(() => {
  loadUserData()
  loadSettings()
})

function loadUserData() {
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      currentUser.value = JSON.parse(userData)
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
  }
}

function loadSettings() {
  // Load settings from localStorage or API
  const savedSettings = localStorage.getItem('app_settings')
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings)
      settings.value = { ...settings.value, ...parsed }
    } catch (e) {
      console.error('Error loading settings:', e)
    }
  }
}

function toggleDarkMode(enabled: boolean) {
  $q.dark.set(enabled)
  saveSettings()
  
  $q.notify({
    type: 'positive',
    message: `${enabled ? 'Dark' : 'Light'} mode enabled`,
    position: 'top'
  })
}

function updateCurrency(newCurrency: string) {
  settings.value.currency = newCurrency
  saveSettings()
  
  $q.notify({
    type: 'positive',
    message: `Currency updated to ${newCurrency}`,
    position: 'top'
  })
}

function saveSettings() {
  localStorage.setItem('app_settings', JSON.stringify(settings.value))
}

function formatCurrency(amount: number): string {
  const currency = currencyOptions.find(c => c.code === settings.value.currency)
  if (!currency) return amount.toString()
  
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: currency.code,
    minimumFractionDigits: 2
  }).format(amount)
}


function getRoleLabel(role: string): string {
  switch (role) {
    case 'app_admin': return 'System Administrator'
    case 'company_admin': return 'Company Administrator'
    case 'branch_user': return 'Branch User'
    default: return 'User'
  }
}
</script>

<style scoped>
.general-settings {
  max-width: 800px;
}
</style>