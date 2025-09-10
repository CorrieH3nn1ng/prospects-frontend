<template>
  <div class="company-user-manager">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">Manage Company Users</div>
        <div class="text-subtitle2 text-grey-6">
          Create and manage branch users for {{ currentCompany?.name || 'your company' }}
        </div>
      </div>
      <q-btn
        color="primary"
        icon="person_add"
        label="New Branch User"
        @click="showCreateDialog = true"
      />
    </div>

    <!-- Users Table -->
    <q-table
      :rows="companyUsers"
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
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ editMode ? 'Edit Branch User' : 'Create New Branch User' }}</div>
          <div class="text-caption text-grey-6">
            User will be created for {{ currentCompany?.name }}
          </div>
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
                v-model="userForm.branch_ids"
                :options="availableBranches"
                option-value="id"
                option-label="name"
                label="Branches *"
                outlined
                emit-value
                map-options
                multiple
                use-chips
                class="col"
                :rules="[val => val && val.length > 0 || 'At least one branch is required']"
                hint="Select one or more branches for this user"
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

const $q = useQuasar()

const companyUsers = ref([])
const availableBranches = ref([])
const currentCompany = ref<any>(null)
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
  branch_ids: [],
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
    name: 'branches',
    label: 'Branches',
    field: row => row.branches ? row.branches.map(b => b.name).join(', ') : 'N/A',
    sortable: false,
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

const statusOptions = ['active', 'inactive', 'suspended']

onMounted(() => {
  // Get current company admin info
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      const user = JSON.parse(userData)
      currentCompany.value = user.company
      loadCompanyUsers()
      loadBranches()
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
  }
})

async function loadCompanyUsers() {
  loading.value = true
  
  try {
    // Load all users for the current company from API
    const response = await fetch(`http://localhost:8000/api/users?company_id=${currentCompany.value?.id}&role=branch_user`, {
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
  } catch (error) {
    console.error('Error loading company users:', error)
    companyUsers.value = []
    $q.notify({
      type: 'negative',
      message: 'Failed to load company users',
      position: 'top'
    })
  }
  
  loading.value = false
}

async function loadBranches() {
  try {
    // Load branches for the current company from API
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
    availableBranches.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading branches:', error)
    availableBranches.value = []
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
    branch_ids: user.branches ? user.branches.map(b => b.id) : [],
    status: user.status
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
      const response = await fetch(`http://localhost:8000/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...user,
          status: newStatus
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || `Failed to ${action} user`)
      }

      // Update local data
      user.status = newStatus
      
      $q.notify({
        type: 'positive',
        message: `User ${action}d successfully`,
        position: 'top'
      })
    } catch (error) {
      console.error(`Error ${action}ing user:`, error)
      $q.notify({
        type: 'negative',
        message: error.message || `Failed to ${action} user`,
        position: 'top'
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
      const response = await fetch(`http://localhost:8000/api/users/${user.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to delete user')
      }

      // Remove from local data
      companyUsers.value = companyUsers.value.filter(u => u.id !== user.id)
      
      $q.notify({
        type: 'positive',
        message: 'User deleted successfully',
        position: 'top'
      })
    } catch (error) {
      console.error('Error deleting user:', error)
      $q.notify({
        type: 'negative',
        message: error.message || 'Failed to delete user',
        position: 'top'
      })
    }
  })
}

async function saveUser() {
  saving.value = true
  
  try {
    const userData = {
      name: userForm.value.name,
      email: userForm.value.email,
      role: 'branch_user',
      status: userForm.value.status,
      company_id: currentCompany.value?.id,
      branch_id: userForm.value.branch_ids[0] || null // Use first selected branch as primary
    }

    if (!editMode.value) {
      // Add password fields for new user
      userData.password = userForm.value.password
      userData.password_confirmation = userForm.value.password_confirmation
    }

    if (editMode.value) {
      // Update existing user
      const response = await fetch(`http://localhost:8000/api/users/${userForm.value.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(userData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to update user')
      }

      $q.notify({
        type: 'positive',
        message: 'Branch user updated successfully',
        position: 'top'
      })
    } else {
      // Create new user
      const response = await fetch('http://localhost:8000/api/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(userData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to create user')
      }

      $q.notify({
        type: 'positive',
        message: 'Branch user created successfully',
        position: 'top'
      })
    }
    
    // Reload users to get updated data
    await loadCompanyUsers()
    
  } catch (error) {
    console.error('Error saving user:', error)
    let errorMessage = 'Failed to save user'
    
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

function closeDialog() {
  showCreateDialog.value = false
  editMode.value = false
  userForm.value = {
    id: null,
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    branch_ids: [],
    status: 'active'
  }
}

function getRoleColor(role: string): string {
  switch (role) {
    case 'branch_user': return 'blue'
    default: return 'grey'
  }
}

function getRoleLabel(role: string): string {
  switch (role) {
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