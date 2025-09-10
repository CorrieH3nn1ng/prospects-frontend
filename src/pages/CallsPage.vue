<template>
  <q-page class="main-content">
    <div class="row items-center q-mb-md">
      <div class="text-h5 text-weight-bold">Calls Management</div>
      <q-space />
      <q-btn
        color="primary"
        icon="add"
        label="New Call"
        size="sm"
        @click="showNewCallDialog = true"
      />
    </div>

    <!-- Filters -->
    <q-card class="q-mb-md">
      <q-card-section class="q-pa-md">
        <div class="row q-gutter-sm items-end">
          <q-input
            v-model="filters.search"
            label="Search calls..."
            outlined
            dense
            class="col-md-4 col-12"
          >
            <template v-slot:prepend>
              <q-icon name="search" />
            </template>
          </q-input>
          
          <q-select
            v-model="filters.status"
            :options="statusOptions"
            label="Status"
            outlined
            dense
            clearable
            class="col-md-2 col-12"
          />
          
          <q-input
            v-model="filters.dateFrom"
            label="From Date"
            type="date"
            outlined
            dense
            class="col-md-2 col-12"
          />
          
          <q-input
            v-model="filters.dateTo"
            label="To Date"
            type="date"
            outlined
            dense
            class="col-md-2 col-12"
          />
          
          <q-btn
            color="primary"
            icon="filter_list"
            label="Filter"
            @click="applyFilters"
            class="col-md-1 col-12"
          />
          
          <q-btn
            color="secondary"
            icon="view_column"
            @click="showColumnSettings = true"
            class="col-md-1 col-12"
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- Calls Table -->
    <q-table
      :rows="filteredCalls"
      :columns="columns"
      row-key="id"
      :loading="loading"
      :pagination="pagination"
      @request="onRequest"
      dense
      class="compact-table"
      :table-style="{ 'max-height': '70vh' }"
      virtual-scroll
    >
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <q-chip
            :color="getStatusColor(props.value)"
            text-color="white"
            dense
          >
            {{ props.value }}
          </q-chip>
        </q-td>
      </template>
      
      <template v-slot:body-cell-actions_required="props">
        <q-td :props="props">
          <div class="flex items-center q-gutter-sm">
            <span>{{ props.value.length }} action{{ props.value.length !== 1 ? 's' : '' }}</span>
            <q-icon 
              name="info" 
              color="primary" 
              size="sm"
              v-if="props.value.length > 0"
            >
              <q-tooltip class="bg-white text-black shadow-2" style="max-width: 400px;">
                <div class="q-pa-sm">
                  <div class="text-weight-bold q-mb-sm">Actions Required:</div>
                  <div v-for="action in props.value" :key="action.id" class="q-mb-xs">
                    <q-icon 
                      :name="action.completed ? 'check_circle' : 'radio_button_unchecked'" 
                      :color="action.completed ? 'green' : 'grey'"
                      size="xs"
                    />
                    <span :class="{ 'text-strike': action.completed }" class="q-ml-xs">
                      {{ action.description }}
                    </span>
                    <q-chip 
                      :color="getPriorityColor(action.priority)" 
                      text-color="white" 
                      size="xs" 
                      class="q-ml-sm"
                    >
                      {{ action.priority }}
                    </q-chip>
                    <span v-if="action.due_date" class="text-caption q-ml-sm">
                      (Due: {{ new Date(action.due_date).toLocaleDateString() }})
                    </span>
                  </div>
                </div>
              </q-tooltip>
            </q-icon>
          </div>
        </q-td>
      </template>
      
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            icon="edit"
            color="primary"
            @click="editCall(props.row)"
          />
          <q-btn
            flat
            round
            icon="delete"
            color="negative"
            @click="deleteCall(props.row.id)"
          />
        </q-td>
      </template>
    </q-table>

    <!-- Column Settings Dialog -->
    <q-dialog v-model="showColumnSettings">
      <q-card style="min-width: 400px;">
        <q-card-section>
          <div class="text-h6">Table Columns</div>
          <div class="text-caption text-grey-6">Select which columns to display</div>
        </q-card-section>

        <q-card-section>
          <div class="column q-gutter-sm">
            <q-checkbox
              v-for="column in availableColumns"
              :key="column.name"
              :model-value="column.visible"
              :label="column.label"
              @update:model-value="(val) => toggleColumn(column.name, val)"
              :disable="column.name === 'client'"
            >
              <q-tooltip v-if="column.name === 'client'">
                Client is always visible
              </q-tooltip>
            </q-checkbox>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="showColumnSettings = false" />
          <q-btn 
            flat 
            label="Reset to Default" 
            color="orange"
            @click="resetColumns" 
          />
          <q-btn 
            flat 
            label="Done" 
            color="primary" 
            @click="showColumnSettings = false" 
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- New/Edit Call Dialog -->
    <q-dialog v-model="showNewCallDialog" persistent>
      <CallForm
        :call="selectedCall"
        @save="saveCall"
        @cancel="showNewCallDialog = false"
      />
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import CallForm from '../components/calls/CallForm.vue'
import { useUserPreferences } from '../composables/useUserPreferences'
import type { TableColumnPreference } from '../composables/useUserPreferences'

import type { Opportunity, RouteChallenge, CallNote, CallDocument } from '../composables/useCallConfig'

interface Action {
  id: number
  description: string
  priority: 'Low' | 'Medium' | 'High'
  due_date?: string
  completed: boolean
}

interface Call {
  id: number
  client_id: number
  client?: { name: string }
  contact_person: string
  contact_email: string
  phone: string
  contact_designation: string
  type_of_business: string
  call_type_id: number
  area_of_work: string
  services: number[]
  followup_date: string
  has_drc_office: boolean
  client_interest_level: number
  client_mood: number
  potential_value_id: number
  client_satisfaction_level: number
  status: string
  scheduled_date: string
  actions_required: Action[]
  opportunities: Opportunity[]
  routes_challenges: RouteChallenge[]
  call_notes: CallNote[]
  documents: CallDocument[]
  inco_terms: string
  created_at: string
}

const $q = useQuasar()

const loading = ref(false)
const showNewCallDialog = ref(false)
const selectedCall = ref<Call | null>(null)
const calls = ref<Call[]>([])
const showColumnSettings = ref(false)

const { 
  getQuasarTableColumns, 
  getVisibleCallsColumns,
  updateColumnVisibility,
  defaultCallsTablePreferences,
  getPreferences
} = useUserPreferences()

const availableColumns = ref<TableColumnPreference[]>(defaultCallsTablePreferences)
const visibleColumns = ref(getVisibleCallsColumns())

const filters = ref({
  search: '',
  status: null,
  dateFrom: '',
  dateTo: ''
})

const statusOptions = [
  'Scheduled',
  'Completed',
  'Cancelled',
  'Follow-up Required'
]

const pagination = ref({
  sortBy: 'created_at',
  descending: true,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0
})

const columns = computed(() => {
  // Force reactivity by accessing visibleColumns.value
  visibleColumns.value
  return getQuasarTableColumns()
})

const filteredCalls = computed(() => {
  return calls.value.filter(call => {
    const matchesSearch = !filters.value.search || 
      (call.client?.name || '').toLowerCase().includes(filters.value.search.toLowerCase()) ||
      call.contact_person.toLowerCase().includes(filters.value.search.toLowerCase()) ||
      call.contact_email.toLowerCase().includes(filters.value.search.toLowerCase()) ||
      call.type_of_business.toLowerCase().includes(filters.value.search.toLowerCase())
    
    const matchesStatus = !filters.value.status || call.status === filters.value.status
    
    return matchesSearch && matchesStatus
  })
})

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    'Scheduled': 'blue',
    'Completed': 'green',
    'Cancelled': 'red',
    'Follow-up Required': 'orange'
  }
  return colors[status] || 'grey'
}

function getPriorityColor(priority: string) {
  const colors: Record<string, string> = {
    'Low': 'green',
    'Medium': 'orange',
    'High': 'red'
  }
  return colors[priority] || 'grey'
}

function toggleColumn(columnName: string, visible: boolean) {
  updateColumnVisibility('callsTable', columnName, visible)
  // Update local state
  const column = availableColumns.value.find(col => col.name === columnName)
  if (column) {
    column.visible = visible
  }
  // Force table to re-render by updating columns
  refreshTable()
}

function refreshTable() {
  // Force reactivity by creating new reference
  visibleColumns.value = getVisibleCallsColumns()
  // Clear localStorage cache and reload preferences to force refresh
  localStorage.removeItem('user_table_preferences_cache')
  // Force the columns computed to re-evaluate
  // We need to trigger a full re-computation of the table columns
}

function resetColumns() {
  defaultCallsTablePreferences.forEach(col => {
    updateColumnVisibility('callsTable', col.name, col.visible)
  })
  availableColumns.value = [...defaultCallsTablePreferences]
  refreshTable()
}

function onRequest(props: any) {
  // Handle table pagination and sorting
  pagination.value = props.pagination
  loadCalls()
}

function applyFilters() {
  loadCalls()
}

function editCall(call: Call) {
  selectedCall.value = call
  showNewCallDialog.value = true
}

async function deleteCall(id: number) {
  $q.dialog({
    title: 'Confirm Delete',
    message: 'Are you sure you want to delete this call? This action cannot be undone.',
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/calls/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to delete call')
      }

      calls.value = calls.value.filter(call => call.id !== id)
      
      $q.notify({
        type: 'positive',
        message: 'Call deleted successfully',
        position: 'top'
      })
    } catch (error) {
      console.error('Error deleting call:', error)
      $q.notify({
        type: 'negative',
        message: error.message || 'Failed to delete call',
        position: 'top'
      })
    }
  })
}

async function saveCall(callData: Partial<Call>) {
  try {
    // Get current user data for company and branch
    const userData = localStorage.getItem('user_data')
    if (!userData) {
      throw new Error('User data not found')
    }
    
    const user = JSON.parse(userData)
    const rawCallData = {
      ...callData,
      company_id: user.company?.id,
      branch_id: user.branch?.id,
      user_id: user.id
    }
    
    // Convert undefined values to null and ensure proper data types for Laravel compatibility
    const apiCallData = Object.fromEntries(
      Object.entries(rawCallData).map(([key, value]) => {
        if (value === undefined) return [key, null]
        
        // Convert call_type_id to string as expected by backend
        if (key === 'call_type_id' && value !== null) {
          return [key, String(value)]
        }
        
        return [key, value]
      })
    )
    

    if (selectedCall.value) {
      // Edit existing call
      const response = await fetch(`http://localhost:8000/api/calls/${selectedCall.value.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(apiCallData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to update call')
      }

      $q.notify({
        type: 'positive',
        message: 'Call updated successfully',
        position: 'top'
      })
    } else {
      // Add new call
      const response = await fetch('http://localhost:8000/api/calls', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(apiCallData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to create call')
      }

      $q.notify({
        type: 'positive',
        message: 'Call created successfully',
        position: 'top'
      })
    }
    
    // Reload calls to get updated data
    await loadCalls()
    
  } catch (error) {
    console.error('Error saving call:', error)
    $q.notify({
      type: 'negative',
      message: error.message || 'Failed to save call',
      position: 'top'
    })
  }
  
  showNewCallDialog.value = false
  selectedCall.value = null
}

async function loadCalls() {
  loading.value = true
  try {
    // Get current user for branch filtering
    const userData = localStorage.getItem('user_data')
    let params = ''
    if (userData) {
      const user = JSON.parse(userData)
      if (user.branch?.id) {
        params = `?branch_id=${user.branch.id}`
      } else if (user.company?.id) {
        params = `?company_id=${user.company.id}`
      }
    }
    
    const response = await fetch(`http://localhost:8000/api/calls${params}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    calls.value = data?.data || data || []
    
    pagination.value.rowsNumber = calls.value.length
  } catch (error) {
    console.error('Failed to load calls:', error)
    calls.value = []
    $q.notify({
      type: 'negative',
      message: 'Failed to load calls',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCalls()
  // Initialize column settings - make sure availableColumns reflects current preferences
  const currentPrefs = getPreferences()
  availableColumns.value = [...currentPrefs.callsTable.columns]
  visibleColumns.value = getVisibleCallsColumns()
})
</script>

<style scoped>
.compact-table {
  font-size: 13px;
}

.compact-table :deep(.q-table__container) {
  border-radius: 4px;
}

.compact-table :deep(.q-table thead tr) {
  height: 40px;
}

.compact-table :deep(.q-table tbody td) {
  padding: 4px 8px;
  height: 35px;
  font-size: 12px;
}

.compact-table :deep(.q-table thead th) {
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 600;
}

.compact-table :deep(.q-table .text-truncate) {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.compact-table :deep(.q-chip) {
  font-size: 11px;
  height: 20px;
  min-height: 20px;
}

.compact-table :deep(.q-btn) {
  min-height: 28px;
  padding: 4px 8px;
}

.compact-table :deep(.q-table__card) {
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.main-content {
  padding: 12px;
}

.main-content .q-card {
  margin-bottom: 12px;
}

.main-content .q-card-section {
  padding: 12px;
}

.main-content .q-input {
  font-size: 13px;
}

.main-content .q-select {
  font-size: 13px;
}
</style>