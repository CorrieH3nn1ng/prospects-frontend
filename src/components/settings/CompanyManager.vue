<template>
  <div class="company-manager">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">Company Management</div>
        <div class="text-subtitle2 text-grey-6">Manage company accounts and subscriptions</div>
      </div>
      <q-btn
        color="primary"
        icon="add"
        label="New Company"
        @click="showCreateDialog = true"
      />
    </div>

    <!-- Companies Table -->
    <q-table
      :rows="companies"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      class="company-table"
    >
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            color="primary"
            icon="edit"
            size="sm"
            @click="editCompany(props.row)"
          >
            <q-tooltip>Edit Company</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="negative"
            icon="delete"
            size="sm"
            @click="deleteCompany(props.row)"
          >
            <q-tooltip>Delete Company</q-tooltip>
          </q-btn>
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

      <template v-slot:body-cell-subscription="props">
        <q-td :props="props">
          <q-chip
            :color="getSubscriptionColor(props.row.subscription_plan)"
            text-color="white"
            size="sm"
          >
            {{ props.row.subscription_plan }}
          </q-chip>
        </q-td>
      </template>
    </q-table>

    <!-- Create/Edit Company Dialog -->
    <q-dialog v-model="showCreateDialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ editMode ? 'Edit Company' : 'Create New Company' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="saveCompany" class="q-gutter-md">
            <q-input
              v-model="companyForm.name"
              label="Company Name"
              outlined
              :rules="[val => !!val || 'Company name is required']"
            />

            <q-input
              v-model="companyForm.email"
              label="Contact Email"
              type="email"
              outlined
              :rules="[val => !!val || 'Email is required']"
            />

            <q-input
              v-model="companyForm.phone"
              label="Phone Number"
              outlined
            />

            <q-input
              v-model="companyForm.address"
              label="Address"
              outlined
              type="textarea"
              rows="3"
            />

            <div class="row q-gutter-md">
              <q-input
                v-model="companyForm.website"
                label="Website"
                outlined
                class="col"
              />
              <q-input
                v-model="companyForm.business_registration"
                label="Business Registration"
                outlined
                class="col"
              />
            </div>

            <q-input
              v-model="companyForm.tax_number"
              label="Tax Number"
              outlined
            />

            <q-select
              v-model="companyForm.subscription_plan"
              :options="subscriptionPlans"
              label="Subscription Plan"
              outlined
              :rules="[val => !!val || 'Subscription plan is required']"
            />

            <q-select
              v-model="companyForm.status"
              :options="statusOptions"
              label="Status"
              outlined
              :rules="[val => !!val || 'Status is required']"
            />
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="closeDialog" />
          <q-btn
            color="primary"
            label="Save"
            @click="saveCompany"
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

const companies = ref([])
const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const editMode = ref(false)

const companyForm = ref({
  id: null,
  name: '',
  email: '',
  phone: '',
  address: '',
  website: '',
  business_registration: '',
  tax_number: '',
  subscription_plan: '',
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
    label: 'Company Name',
    field: 'name',
    sortable: true,
    align: 'left'
  },
  {
    name: 'email',
    label: 'Contact Email',
    field: 'email',
    sortable: true,
    align: 'left'
  },
  {
    name: 'subscription',
    label: 'Plan',
    field: 'subscription_plan',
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

const subscriptionPlans = ['basic', 'premium', 'enterprise']
const statusOptions = ['active', 'inactive', 'suspended']

onMounted(() => {
  loadCompanies()
})

async function loadCompanies() {
  loading.value = true
  
  try {
    const data = await ApiService.get('/companies')
    companies.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading companies:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to load companies',
      position: 'top'
    })
    companies.value = []
  }
  
  loading.value = false
}

function editCompany(company: any) {
  editMode.value = true
  companyForm.value = { ...company }
  showCreateDialog.value = true
}

function deleteCompany(company: any) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete ${company.name}? This will also delete all associated users and data.`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await ApiService.delete(`/companies/${company.id}`)
      await loadCompanies() // Reload to get updated data
      $q.notify({
        type: 'positive',
        message: 'Company deleted successfully',
        position: 'top'
      })
    } catch (error: any) {
      console.error('Error deleting company:', error)
      $q.notify({
        type: 'negative',
        message: error.response?.data?.message || 'Failed to delete company',
        position: 'top'
      })
    }
  })
}

async function saveCompany() {
  saving.value = true
  
  try {
    if (editMode.value) {
      // Update existing company
      await ApiService.put(`/companies/${companyForm.value.id}`, companyForm.value)
      
      $q.notify({
        type: 'positive',
        message: 'Company updated successfully',
        position: 'top'
      })
    } else {
      // Create new company
      await ApiService.post('/companies', companyForm.value)
      
      $q.notify({
        type: 'positive',
        message: 'Company created successfully',
        position: 'top'
      })
    }
    
    // Reload companies to get updated data
    await loadCompanies()
  } catch (error: any) {
    console.error('Error saving company:', error)
    $q.notify({
      type: 'negative',
      message: error.response?.data?.message || 'Failed to save company',
      position: 'top'
    })
  }
  
  saving.value = false
  closeDialog()
}

function closeDialog() {
  showCreateDialog.value = false
  editMode.value = false
  companyForm.value = {
    id: null,
    name: '',
    email: '',
    phone: '',
    address: '',
    website: '',
    business_registration: '',
    tax_number: '',
    subscription_plan: '',
    status: 'active'
  }
}

function getSubscriptionColor(plan: string): string {
  switch (plan) {
    case 'basic': return 'blue'
    case 'premium': return 'orange'
    case 'enterprise': return 'purple'
    default: return 'grey'
  }
}
</script>

<style scoped>
.company-table {
  box-shadow: 0 1px 5px rgba(0,0,0,0.2), 0 2px 2px rgba(0,0,0,0.14), 0 3px 1px -2px rgba(0,0,0,0.12);
}
</style>