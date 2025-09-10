<template>
  <div>
    <div class="row items-center q-mb-lg">
      <div class="text-h5">Clients Management</div>
      <q-space />
      <q-btn
        color="primary"
        icon="add"
        label="New Client"
        @click="showDialog = true, selectedItem = null"
      />
    </div>

    <!-- Search and Filters -->
    <q-card class="q-mb-lg">
      <q-card-section>
        <div class="row q-gutter-md">
          <q-input
            v-model="search"
            label="Search clients..."
            outlined
            dense
            clearable
            class="col"
          >
            <template v-slot:prepend>
              <q-icon name="search" />
            </template>
          </q-input>
          
          <q-select
            v-model="statusFilter"
            :options="statusFilterOptions"
            label="Filter by Status"
            outlined
            dense
            clearable
            class="col-auto"
            style="min-width: 200px"
          />
          
          <q-btn
            v-if="incompleteClientsCount > 0"
            color="warning"
            icon="warning"
            :label="`${incompleteClientsCount} Incomplete Clients`"
            @click="showIncompleteOnly"
            outline
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- Clients Table -->
    <q-table
      :rows="filteredItems"
      :columns="columns"
      row-key="id"
      :loading="loading"
      :pagination="pagination"
    >
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <q-badge 
            :color="getStatusColor(props.row.status)" 
            :label="getStatusLabel(props.row.status)" 
          />
          <q-icon 
            v-if="props.row.tags && Array.isArray(props.row.tags) && props.row.tags.includes('needs-completion')"
            name="warning"
            color="warning"
            class="q-ml-sm"
          >
            <q-tooltip>Created from call - needs completion</q-tooltip>
          </q-icon>
        </q-td>
      </template>
      
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            icon="edit"
            color="primary"
            @click="editItem(props.row)"
          />
          <q-btn
            flat
            round
            icon="delete"
            color="negative"
            @click="deleteItem(props.row.id)"
          />
        </q-td>
      </template>
    </q-table>

    <!-- Client Dialog -->
    <q-dialog v-model="showDialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ selectedItem ? 'Edit Client' : 'New Client' }}</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="saveItem" class="q-gutter-md">
            <q-input
              v-model="form.name"
              label="Company Name *"
              outlined
              :rules="[val => !!val || 'Company name is required']"
            />

            <q-input
              v-model="form.primary_contact_name"
              label="Primary Contact Name"
              outlined
            />

            <q-input
              v-model="form.email"
              label="Email"
              outlined
              type="email"
            />

            <div class="row q-gutter-md">
              <q-input
                v-model="form.phone"
                label="Phone Number"
                outlined
                type="tel"
                class="col"
              />
              <q-input
                v-model="form.website"
                label="Website"
                outlined
                type="url"
                placeholder="https://example.com"
                class="col"
              />
            </div>

            <div class="row q-gutter-md">
              <q-input
                v-model="form.primary_contact_email"
                label="Primary Contact Email"
                outlined
                type="email"
                class="col"
              />
              <q-input
                v-model="form.primary_contact_phone"
                label="Primary Contact Phone"
                outlined
                type="tel"
                class="col"
              />
            </div>

            <q-input
              v-model="form.primary_contact_designation"
              label="Primary Contact Designation"
              outlined
              placeholder="e.g., CEO, Manager, etc."
            />

            <q-input
              v-model="form.address"
              label="Address"
              outlined
              type="textarea"
              rows="3"
            />

            <div class="row q-gutter-md">
              <q-input
                v-model="form.city"
                label="City"
                outlined
                class="col"
              />
              <q-input
                v-model="form.state"
                label="State/Province"
                outlined
                class="col"
              />
              <q-input
                v-model="form.postal_code"
                label="Postal Code"
                outlined
                class="col"
              />
              <q-input
                v-model="form.country"
                label="Country"
                outlined
                class="col"
              />
            </div>

            <div class="row q-gutter-md">
              <q-select
                v-model="form.industry"
                :options="industries"
                label="Industry"
                outlined
                class="col"
              />
              <q-input
                v-model="form.business_type"
                label="Business Type"
                outlined
                class="col"
                placeholder="e.g., Corporation, LLC, etc."
              />
            </div>

            <div class="row q-gutter-md">
              <q-input
                v-model.number="form.employee_count"
                label="Employee Count"
                outlined
                type="number"
                min="0"
                class="col"
              />
              <q-input
                v-model.number="form.annual_revenue"
                label="Annual Revenue"
                outlined
                type="number"
                min="0"
                step="0.01"
                class="col"
                placeholder="USD"
              />
            </div>

            <q-select
              v-model="form.status"
              :options="statusOptions"
              label="Status"
              outlined
            />

            <q-input
              v-model="form.notes"
              label="Notes"
              outlined
              type="textarea"
              rows="3"
              placeholder="Additional notes about this client"
            />

            <div class="row justify-end q-gutter-sm">
              <q-btn
                label="Cancel"
                color="grey"
                flat
                v-close-popup
              />
              <q-btn
                type="submit"
                label="Save"
                color="primary"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useClients, type Client } from '../../composables/useClients'

const { clients, loadClients, addClient, updateClient, deleteClient } = useClients()

const loading = ref(false)
const showDialog = ref(false)
const selectedItem = ref<Client | null>(null)
const search = ref('')
const statusFilter = ref('')

const industries = [
  'Technology',
  'Healthcare',
  'Finance',
  'Manufacturing',
  'Retail',
  'Education',
  'Construction',
  'Other'
]

const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Prospect', value: 'prospect' },
  { label: 'Customer', value: 'customer' },
  { label: 'Incomplete', value: 'incomplete' }
]

const statusFilterOptions = [
  { label: 'All Clients', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Prospect', value: 'prospect' },
  { label: 'Customer', value: 'customer' },
  { label: 'Incomplete (Needs Completion)', value: 'incomplete' }
]

const form = ref<Partial<Client>>({
  name: '',
  email: '',
  phone: '',
  website: '',
  address: '',
  city: '',
  state: '',
  postal_code: '',
  country: '',
  industry: '',
  business_type: '',
  employee_count: 0,
  annual_revenue: 0,
  primary_contact_name: '',
  primary_contact_email: '',
  primary_contact_phone: '',
  primary_contact_designation: '',
  status: 'prospect',
  notes: '',
  tags: []
})

const pagination = ref({
  rowsPerPage: 10
})

const columns = [
  {
    name: 'code',
    label: 'Code',
    align: 'left' as const,
    field: 'code',
    sortable: true
  },
  {
    name: 'name',
    required: true,
    label: 'Company Name',
    align: 'left' as const,
    field: 'name',
    sortable: true
  },
  {
    name: 'primary_contact_name',
    label: 'Primary Contact',
    align: 'left' as const,
    field: 'primary_contact_name',
    sortable: true
  },
  {
    name: 'email',
    label: 'Email',
    align: 'left' as const,
    field: 'email',
    sortable: true
  },
  {
    name: 'phone',
    label: 'Phone',
    align: 'left' as const,
    field: 'phone'
  },
  {
    name: 'city',
    label: 'City',
    align: 'left' as const,
    field: 'city',
    sortable: true
  },
  {
    name: 'status',
    label: 'Status',
    align: 'center' as const,
    field: 'status',
    sortable: true
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center' as const,
    field: 'actions'
  }
]

const filteredItems = computed(() => {
  let filtered = clients.value

  // Apply status filter
  if (statusFilter.value) {
    filtered = filtered.filter(client => client.status === statusFilter.value)
  }
  
  // Apply search filter
  if (search.value) {
    filtered = filtered.filter(client =>
      client.name.toLowerCase().includes(search.value.toLowerCase()) ||
      (client.primary_contact_name || '').toLowerCase().includes(search.value.toLowerCase()) ||
      (client.email || '').toLowerCase().includes(search.value.toLowerCase()) ||
      (client.tags && Array.isArray(client.tags) && client.tags.some(tag => 
        tag.toLowerCase().includes(search.value.toLowerCase())
      ))
    )
  }
  
  return filtered
})

const incompleteClientsCount = computed(() => {
  return clients.value.filter(client => 
    client.tags && Array.isArray(client.tags) && client.tags.includes('needs-completion')
  ).length
})

function editItem(item: Client) {
  selectedItem.value = item
  form.value = { ...item }
  showDialog.value = true
}

function getStatusColor(status: string) {
  switch (status) {
    case 'active': return 'green'
    case 'inactive': return 'orange'
    case 'prospect': return 'blue'
    case 'customer': return 'purple'
    case 'incomplete': return 'warning'
    default: return 'grey'
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'incomplete': return 'Needs Completion'
    default: return status || 'active'
  }
}

function showIncompleteOnly() {
  statusFilter.value = ''
  search.value = 'needs-completion'
}

async function deleteItem(id: number) {
  try {
    await deleteClient(id)
  } catch (error) {
    console.error('Error deleting client:', error)
  }
}

async function saveItem() {
  try {
    if (selectedItem.value) {
      // Edit existing
      await updateClient(selectedItem.value.id, form.value)
    } else {
      // Add new
      await addClient(form.value as Omit<Client, 'id' | 'created_at'>)
    }
    
    showDialog.value = false
    resetForm()
  } catch (error) {
    console.error('Error saving client:', error)
  }
}

function resetForm() {
  form.value = {
    name: '',
    email: '',
    phone: '',
    website: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: '',
    industry: '',
    business_type: '',
    employee_count: 0,
    annual_revenue: 0,
    primary_contact_name: '',
    primary_contact_email: '',
    primary_contact_phone: '',
    primary_contact_designation: '',
    status: 'prospect',
    notes: '',
    tags: []
  }
  selectedItem.value = null
}

onMounted(() => {
  loadClients()
})
</script>