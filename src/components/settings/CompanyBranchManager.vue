<template>
  <div class="company-branch-manager">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">Manage Company Branches</div>
        <div class="text-subtitle2 text-grey-6">
          Create and manage branches for {{ currentCompany?.name || 'your company' }}
        </div>
      </div>
      <q-btn
        color="primary"
        icon="add"
        label="New Branch"
        @click="openCreateDialog"
      />
    </div>

    <!-- Branches Table -->
    <q-table
      :rows="branches"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      class="branch-table"
    >
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <q-chip
            :color="props.row.status === 'active' ? 'positive' : 'negative'"
            text-color="white"
            size="sm"
          >
            {{ props.row.status }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            color="primary"
            icon="edit"
            size="sm"
            @click="editBranch(props.row)"
          >
            <q-tooltip>Edit Branch</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="warning"
            :icon="props.row.status === 'active' ? 'block' : 'check_circle'"
            size="sm"
            @click="toggleBranchStatus(props.row)"
          >
            <q-tooltip>{{ props.row.status === 'active' ? 'Deactivate' : 'Activate' }}</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="negative"
            icon="delete"
            size="sm"
            @click="deleteBranch(props.row)"
          >
            <q-tooltip>Delete Branch</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- Create/Edit Branch Dialog -->
    <q-dialog v-model="showCreateDialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ editMode ? 'Edit Branch' : 'Create New Branch' }}</div>
          <div class="text-caption text-grey-6">
            Branch for {{ currentCompany?.name }}
          </div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="saveBranch" class="q-gutter-md">
            <q-input
              v-model="branchForm.name"
              label="Branch Name"
              outlined
              :rules="[val => !!val || 'Branch name is required']"
              placeholder="e.g., Main Office, Sales Division, Support Center"
            />

            <q-input
              v-model="branchForm.code"
              label="Branch Code"
              outlined
              :rules="[val => !!val || 'Branch code is required']"
              placeholder="e.g., MAIN001, SALES01, SUP001"
              hint="Unique code for this branch"
            />

            <q-input
              v-model="branchForm.address"
              label="Address"
              outlined
              type="textarea"
              rows="3"
              placeholder="Branch physical address"
            />

            <div class="row q-gutter-md">
              <q-input
                v-model="branchForm.phone"
                label="Phone Number"
                outlined
                class="col"
                placeholder="+1 234 567 8900"
              />
              <q-input
                v-model="branchForm.email"
                label="Contact Email"
                type="email"
                outlined
                class="col"
                placeholder="branch@company.com"
              />
            </div>

            <q-select
              v-model="branchForm.manager"
              :options="companyAdmins"
              option-value="id"
              option-label="name"
              label="Branch Manager (Company Admins only)"
              outlined
              clearable
              :rules="[val => !!val || 'Branch manager is required']"
            >
              <template v-slot:option="scope">
                <q-item v-bind="scope.itemProps">
                  <q-item-section>
                    <q-item-label>{{ scope.opt.name }}</q-item-label>
                    <q-item-label caption>{{ scope.opt.email }} - {{ getRoleLabel(scope.opt.role) }}</q-item-label>
                  </q-item-section>
                </q-item>
              </template>
            </q-select>

            <div class="row q-gutter-md">
              <q-select
                v-model="branchForm.currency"
                :options="currencyOptions"
                option-value="code"
                option-label="label"
                label="Branch Currency"
                outlined
                emit-value
                map-options
                class="col"
                hint="Leave empty to use company default currency"
                clearable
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

              <q-select
                v-model="branchForm.status"
                :options="statusOptions"
                label="Status"
                outlined
                class="col"
                :rules="[val => !!val || 'Status is required']"
              />
            </div>
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="closeDialog" />
          <q-btn
            color="primary"
            label="Save"
            @click="saveBranch"
            :loading="saving"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

const branches = ref([])
const companyUsers = ref([])
const companyAdmins = ref([])
const currentCompany = ref<any>(null)
const currentUser = ref<any>(null)
const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const editMode = ref(false)

const branchForm = ref({
  id: null,
  name: '',
  code: '',
  address: '',
  phone: '',
  email: '',
  manager: null,
  currency: null,
  status: 'active'
})

const columns = [
  {
    name: 'id',
    label: 'ID',
    field: 'id',
    sortable: true,
    align: 'left'
  },
  {
    name: 'name',
    label: 'Branch Name',
    field: 'name',
    sortable: true,
    align: 'left'
  },
  {
    name: 'code',
    label: 'Code',
    field: 'code',
    sortable: true,
    align: 'left'
  },
  {
    name: 'manager',
    label: 'Manager',
    field: row => row.manager ? row.manager.name : 'Not Assigned',
    sortable: true,
    align: 'left'
  },
  {
    name: 'phone',
    label: 'Phone',
    field: 'phone',
    sortable: false,
    align: 'left'
  },
  {
    name: 'currency',
    label: 'Currency',
    field: row => row.currency || 'Default',
    sortable: true,
    align: 'center'
  },
  {
    name: 'status',
    label: 'Status',
    field: 'status',
    sortable: true,
    align: 'center'
  },
  {
    name: 'created_at',
    label: 'Created',
    field: 'created_at',
    sortable: true,
    align: 'left',
    format: (val: string) => new Date(val).toLocaleDateString()
  },
  {
    name: 'actions',
    label: 'Actions',
    field: 'actions',
    align: 'center'
  }
]

const statusOptions = ['active', 'inactive']

const currencyOptions = [
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', label: 'South African Rand (ZAR)' },
  { code: 'USD', name: 'US Dollar', symbol: '$', label: 'US Dollar (USD)' },
  { code: 'EUR', name: 'Euro', symbol: '€', label: 'Euro (EUR)' },
  { code: 'GBP', name: 'British Pound', symbol: '£', label: 'British Pound (GBP)' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', label: 'Australian Dollar (AUD)' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', label: 'Canadian Dollar (CAD)' }
]

onMounted(() => {
  // Get current company admin info
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      const user = JSON.parse(userData)
      currentCompany.value = user.company
      currentUser.value = user
      loadBranches()
      loadCompanyUsers()
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
  }
})

async function loadBranches() {
  loading.value = true
  
  try {
    // Load branches for current company from API
    const response = await fetch(`http://localhost:8000/api/branches?company_id=${currentCompany.value?.id}`, {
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
    branches.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading branches:', error)
    branches.value = []
    $q.notify({
      type: 'negative',
      message: 'Failed to load branches',
      position: 'top'
    })
  }
  
  loading.value = false
}

async function loadCompanyUsers() {
  try {
    // Load all users for the current company
    const response = await fetch(`http://localhost:8000/api/users?company_id=${currentCompany.value?.id}`, {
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
    companyUsers.value = data?.data || data || []
    
    // Filter to show only company admins for branch manager selection
    companyAdmins.value = companyUsers.value.filter(user => user.role === 'company_admin')
  } catch (error) {
    console.error('Error loading company users:', error)
    companyUsers.value = []
    companyAdmins.value = []
  }
}

function editBranch(branch: any) {
  editMode.value = true
  branchForm.value = { ...branch }
  showCreateDialog.value = true
}

function toggleBranchStatus(branch: any) {
  const newStatus = branch.status === 'active' ? 'inactive' : 'active'
  const action = newStatus === 'active' ? 'activate' : 'deactivate'
  
  $q.dialog({
    title: `Confirm ${action}`,
    message: `Are you sure you want to ${action} ${branch.name}?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/branches/${branch.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...branch,
          status: newStatus
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || `Failed to ${action} branch`)
      }

      // Update local data
      branch.status = newStatus
      
      $q.notify({
        type: 'positive',
        message: `Branch ${action}d successfully`,
        position: 'top'
      })
    } catch (error) {
      console.error(`Error ${action}ing branch:`, error)
      $q.notify({
        type: 'negative',
        message: error.message || `Failed to ${action} branch`,
        position: 'top'
      })
    }
  })
}

function deleteBranch(branch: any) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete ${branch.name}? This action cannot be undone and may affect users assigned to this branch.`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/branches/${branch.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to delete branch')
      }

      // Remove from local data
      branches.value = branches.value.filter(b => b.id !== branch.id)
      
      $q.notify({
        type: 'positive',
        message: 'Branch deleted successfully',
        position: 'top'
      })
    } catch (error) {
      console.error('Error deleting branch:', error)
      $q.notify({
        type: 'negative',
        message: error.message || 'Failed to delete branch',
        position: 'top'
      })
    }
  })
}

async function saveBranch() {
  saving.value = true
  
  try {
    const branchData = {
      name: branchForm.value.name,
      code: branchForm.value.code,
      address: branchForm.value.address,
      phone: branchForm.value.phone,
      email: branchForm.value.email,
      manager_id: branchForm.value.manager?.id || null,
      currency: branchForm.value.currency,
      status: branchForm.value.status,
      company_id: currentCompany.value?.id
    }

    if (editMode.value) {
      // Update existing branch
      const response = await fetch(`http://localhost:8000/api/branches/${branchForm.value.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(branchData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to update branch')
      }

      $q.notify({
        type: 'positive',
        message: 'Branch updated successfully',
        position: 'top'
      })
    } else {
      // Create new branch
      const response = await fetch('http://localhost:8000/api/branches', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(branchData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to create branch')
      }

      $q.notify({
        type: 'positive',
        message: 'Branch created successfully',
        position: 'top'
      })
    }
    
    // Reload branches to get updated data
    await loadBranches()
    
  } catch (error) {
    console.error('Error saving branch:', error)
    let errorMessage = 'Failed to save branch'
    
    if (error.message) {
      errorMessage = error.message
    }
    
    $q.notify({
      type: 'negative',
      message: errorMessage,
      position: 'top',
      timeout: 5000
    })
  }
  
  saving.value = false
  closeDialog()
}

function openCreateDialog() {
  editMode.value = false
  // Find the default manager (current user or first company admin)
  const defaultManager = companyAdmins.value.find(admin => admin.id === currentUser.value?.id) || companyAdmins.value[0] || null
  
  branchForm.value = {
    id: null,
    name: '',
    code: '',
    address: '',
    phone: '',
    email: '',
    manager: defaultManager,
    currency: null,
    status: 'active'
  }
  showCreateDialog.value = true
}

function closeDialog() {
  showCreateDialog.value = false
  editMode.value = false
  branchForm.value = {
    id: null,
    name: '',
    code: '',
    address: '',
    phone: '',
    email: '',
    manager: null,
    currency: null,
    status: 'active'
  }
}

function getRoleLabel(role: string): string {
  switch (role) {
    case 'company_admin': return 'Company Admin'
    case 'branch_user': return 'Branch User'
    default: return 'User'
  }
}

function getManagerDisplayName(managerId: number | null): string {
  if (!managerId) return ''
  const manager = companyAdmins.value.find(user => user.id === managerId)
  return manager ? manager.name : ''
}

function getEffectiveCurrency(branchCurrency: string | null): string {
  if (branchCurrency) {
    return branchCurrency
  }
  
  // Get company default currency
  const savedSettings = localStorage.getItem('app_settings')
  if (savedSettings) {
    try {
      const settings = JSON.parse(savedSettings)
      return settings.currency || 'ZAR'
    } catch (e) {
      return 'ZAR'
    }
  }
  return 'ZAR'
}
</script>

<style scoped>
.branch-table {
  box-shadow: 0 1px 5px rgba(0,0,0,0.2), 0 2px 2px rgba(0,0,0,0.14), 0 3px 1px -2px rgba(0,0,0,0.12);
}
</style>