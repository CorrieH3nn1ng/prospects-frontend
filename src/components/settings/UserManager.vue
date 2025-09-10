<template>
  <div class="user-manager">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">User Management</div>
        <div class="text-subtitle2 text-grey-6">Create and manage system users</div>
      </div>
      <q-btn
        color="primary"
        icon="person_add"
        label="New User"
        @click="showCreateDialog = true"
      />
    </div>

    <!-- Users Table -->
    <q-table
      :rows="users"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      class="user-table"
    >
      <template v-slot:body-cell-role="props">
        <q-td :props="props">
          <q-chip
            :color="getRoleColor(props.row.role)"
            text-color="white"
            size="sm"
          >
            {{ getRoleLabel(props.row.role) }}
          </q-chip>
        </q-td>
      </template>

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
            @click="editUser(props.row)"
          >
            <q-tooltip>Edit User</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="warning"
            :icon="props.row.status === 'active' ? 'block' : 'check_circle'"
            size="sm"
            @click="toggleUserStatus(props.row)"
          >
            <q-tooltip>{{ props.row.status === 'active' ? 'Suspend' : 'Activate' }}</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="negative"
            icon="delete"
            size="sm"
            @click="deleteUser(props.row)"
          >
            <q-tooltip>Delete User</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- Create/Edit User Dialog -->
    <q-dialog v-model="showCreateDialog" persistent>
      <q-card style="min-width: 600px">
        <q-card-section>
          <div class="text-h6">{{ editMode ? 'Edit User' : 'Create New User' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="saveUser" class="q-gutter-md">
            <div class="row q-gutter-md">
              <q-input
                v-model="userForm.name"
                label="Full Name"
                outlined
                class="col"
                :rules="[val => !!val || 'Name is required']"
              />
              <q-input
                v-model="userForm.email"
                label="Email"
                type="email"
                outlined
                class="col"
                :rules="[val => !!val || 'Email is required']"
              />
            </div>

            <div class="row q-gutter-md" v-if="!editMode">
              <q-input
                v-model="userForm.password"
                label="Password"
                type="password"
                outlined
                class="col"
                :rules="[val => !!val || 'Password is required']"
              />
              <q-input
                v-model="userForm.password_confirmation"
                label="Confirm Password"
                type="password"
                outlined
                class="col"
                :rules="[
                  val => !!val || 'Password confirmation is required',
                  val => val === userForm.password || 'Passwords do not match'
                ]"
              />
            </div>

            <div class="row q-gutter-md">
              <q-select
                v-model="userForm.role"
                :options="roleOptions"
                option-value="value"
                option-label="label"
                label="Role"
                outlined
                emit-value
                map-options
                class="col"
                :rules="[val => !!val || 'Role is required']"
                @update:model-value="onRoleChange"
              />
              <q-select
                v-model="userForm.status"
                :options="statusOptions"
                label="Status"
                outlined
                class="col"
                :rules="[val => !!val || 'Status is required']"
              />
            </div>

            <!-- Company and Branch Selection -->
            <div v-show="userForm.role === 'company_admin' || userForm.role === 'branch_user'" class="row q-gutter-md">
              <q-select
                v-model="userForm.company_id"
                :options="companyOptions"
                option-value="id"
                option-label="name"
                label="Company *"
                outlined
                emit-value
                map-options
                class="col"
                :rules="[val => !!val || 'Company is required']"
                @update:model-value="onCompanyChange"
              />
              <q-select
                v-if="userForm.role === 'branch_user' && branches.length > 0"
                v-model="userForm.branch_id"
                :options="branches"
                option-value="id"
                option-label="name"
                label="Branch *"
                outlined
                emit-value
                map-options
                class="col"
                :rules="[val => !!val || 'Branch is required']"
              />
              <div v-else-if="userForm.role === 'branch_user'" class="col">
                <q-input 
                  label="Branch" 
                  outlined 
                  readonly 
                  value="Select a company first" 
                  class="text-grey-6"
                />
              </div>
            </div>
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="closeDialog" />
          <q-btn
            color="primary"
            label="Save"
            @click="saveUser"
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
import { ApiService } from '../../services/api'

const $q = useQuasar()

const users = ref([])
const companies = ref([])
const branches = ref([])
const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const editMode = ref(false)

const userForm = ref({
  id: null,
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  role: '',
  status: 'active',
  company_id: null,
  branch_id: null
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
    label: 'Name',
    field: 'name',
    sortable: true,
    align: 'left'
  },
  {
    name: 'email',
    label: 'Email',
    field: 'email',
    sortable: true,
    align: 'left'
  },
  {
    name: 'role',
    label: 'Role',
    field: 'role',
    sortable: true,
    align: 'center'
  },
  {
    name: 'company',
    label: 'Company',
    field: row => row.company?.name || 'N/A',
    sortable: true,
    align: 'left'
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

const roleOptions = [
  { label: 'System Admin', value: 'app_admin' },
  { label: 'Company Admin', value: 'company_admin' },
  { label: 'Branch User', value: 'branch_user' }
]

const statusOptions = ['active', 'inactive', 'suspended']

const companyOptions = ref([])

onMounted(() => {
  loadUsers()
  loadCompanies()
})

async function loadUsers() {
  loading.value = true
  
  try {
    const data = await ApiService.get('/users')
    users.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading users:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to load users',
      position: 'top'
    })
    users.value = []
  }
  
  loading.value = false
}

async function loadCompanies() {
  try {
    const data = await ApiService.get('/companies')
    companies.value = data?.data || data || []
    companyOptions.value = companies.value
  } catch (error) {
    console.error('Error loading companies:', error)
    companies.value = []
    companyOptions.value = []
  }
}

function editUser(user: any) {
  editMode.value = true
  userForm.value = {
    id: user.id,
    name: user.name,
    email: user.email,
    password: '',
    password_confirmation: '',
    role: user.role,
    status: user.status,
    company_id: user.company?.id || null,
    branch_id: user.branch?.id || null
  }
  
  if (user.company?.id) {
    onCompanyChange(user.company.id)
  }
  
  showCreateDialog.value = true
}

function toggleUserStatus(user: any) {
  const newStatus = user.status === 'active' ? 'suspended' : 'active'
  const action = newStatus === 'active' ? 'activate' : 'suspend'
  
  $q.dialog({
    title: `Confirm ${action}`,
    message: `Are you sure you want to ${action} ${user.name}?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await ApiService.put(`/users/${user.id}`, { ...user, status: newStatus })
      await loadUsers() // Reload to get updated data
      $q.notify({
        type: 'positive',
        message: `User ${action}d successfully`,
        position: 'top'
      })
    } catch (error: any) {
      console.error('Error updating user status:', error)
      let errorMessage = `Failed to ${action} user`
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.message) {
        errorMessage = error.message
      }
      
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
        timeout: 5000
      })
    }
  })
}

function deleteUser(user: any) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete ${user.name}?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await ApiService.delete(`/users/${user.id}`)
      await loadUsers() // Reload to get updated data
      $q.notify({
        type: 'positive',
        message: 'User deleted successfully',
        position: 'top'
      })
    } catch (error: any) {
      console.error('Error deleting user:', error)
      let errorMessage = 'Failed to delete user'
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.message) {
        errorMessage = error.message
      }
      
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
        timeout: 5000
      })
    }
  })
}

async function saveUser() {
  saving.value = true
  
  try {
    if (editMode.value) {
      // Update existing user
      const userData = { ...userForm.value }
      delete userData.password // Don't send password for updates unless specifically changing it
      delete userData.password_confirmation
      
      await ApiService.put(`/users/${userForm.value.id}`, userData)
      
      $q.notify({
        type: 'positive',
        message: 'User updated successfully',
        position: 'top'
      })
    } else {
      // Create new user
      await ApiService.post('/users', userForm.value)
      
      $q.notify({
        type: 'positive',
        message: 'User created successfully',
        position: 'top'
      })
    }
    
    // Reload users to get updated data
    await loadUsers()
  } catch (error: any) {
    console.error('Error saving user:', error)
    let errorMessage = 'Failed to save user'
    
    if (error.response?.data) {
      if (error.response.data.message) {
        errorMessage = error.response.data.message
      } else if (error.response.data.error) {
        errorMessage = error.response.data.error
      } else if (error.response.data.errors) {
        // Handle validation errors
        const errors = error.response.data.errors
        const firstError = Object.values(errors)[0]
        if (Array.isArray(firstError)) {
          errorMessage = firstError[0]
        } else {
          errorMessage = firstError
        }
      }
    } else if (error.message) {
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

function closeDialog() {
  showCreateDialog.value = false
  editMode.value = false
  branches.value = []
  userForm.value = {
    id: null,
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: '',
    status: 'active',
    company_id: null,
    branch_id: null
  }
}

function onRoleChange(role: string) {
  if (role === 'app_admin') {
    userForm.value.company_id = null
    userForm.value.branch_id = null
    branches.value = []
  }
}

async function onCompanyChange(companyId: number) {
  userForm.value.branch_id = null
  branches.value = []
  
  if (!companyId) return
  
  try {
    const data = await ApiService.get(`/branches?company_id=${companyId}`)
    branches.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading branches:', error)
    branches.value = []
  }
}

function getRoleColor(role: string): string {
  switch (role) {
    case 'app_admin': return 'red'
    case 'company_admin': return 'orange'
    case 'branch_user': return 'blue'
    default: return 'grey'
  }
}

function getRoleLabel(role: string): string {
  switch (role) {
    case 'app_admin': return 'System Admin'
    case 'company_admin': return 'Company Admin'
    case 'branch_user': return 'Branch User'
    default: return 'User'
  }
}
</script>

<style scoped>
.user-table {
  box-shadow: 0 1px 5px rgba(0,0,0,0.2), 0 2px 2px rgba(0,0,0,0.14), 0 3px 1px -2px rgba(0,0,0,0.12);
}
</style>