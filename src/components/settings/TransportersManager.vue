<template>
  <div>
    <div class="row items-center q-mb-lg">
      <div class="text-h5">Transporters Management</div>
      <q-space />
      <q-btn
        color="primary"
        icon="add"
        label="New Transporter"
        @click="showDialog = true, selectedItem = null"
      />
    </div>

    <!-- Search and Filters -->
    <q-card class="q-mb-lg">
      <q-card-section>
        <div class="row q-gutter-md">
          <q-input
            v-model="search"
            label="Search transporters..."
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
            v-model="serviceTypeFilter"
            :options="serviceTypes"
            label="Service Type"
            outlined
            dense
            clearable
            class="col-md-3 col-12"
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- Transporters Table -->
    <q-table
      :rows="filteredItems"
      :columns="columns"
      row-key="id"
      :loading="loading"
      :pagination="pagination"
    >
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

    <!-- Transporter Dialog -->
    <q-dialog v-model="showDialog" persistent>
      <q-card style="min-width: 600px">
        <q-card-section>
          <div class="text-h6">{{ selectedItem ? 'Edit Transporter' : 'New Transporter' }}</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="saveItem" class="q-gutter-md">
            <div class="row q-gutter-md">
              <q-input
                v-model="form.company_name"
                label="Company Name *"
                outlined
                class="col"
                :rules="[val => !!val || 'Company name is required']"
              />

              <q-input
                v-model="form.contact_person"
                label="Contact Person *"
                outlined
                class="col"
                :rules="[val => !!val || 'Contact person is required']"
              />
            </div>

            <div class="row q-gutter-md">
              <q-input
                v-model="form.email"
                label="Email *"
                outlined
                type="email"
                class="col"
                :rules="[val => !!val || 'Email is required']"
              />

              <q-input
                v-model="form.phone"
                label="Phone Number"
                outlined
                type="tel"
                class="col"
              />
            </div>

            <q-input
              v-model="form.address"
              label="Address"
              outlined
              type="textarea"
              rows="2"
            />

            <div class="row q-gutter-md">
              <q-select
                v-model="form.service_type"
                :options="serviceTypes"
                label="Service Type *"
                outlined
                class="col"
                :rules="[val => !!val || 'Service type is required']"
              />

              <q-input
                v-model="form.coverage_area"
                label="Coverage Area"
                outlined
                class="col"
                hint="Geographic coverage area"
              />
            </div>

            <div class="row q-gutter-md">
              <q-input
                v-model="form.fleet_size"
                label="Fleet Size"
                outlined
                type="number"
                class="col"
                hint="Number of vehicles"
              />

              <q-input
                v-model="form.license_number"
                label="License Number"
                outlined
                class="col"
                hint="Transportation license"
              />
            </div>

            <q-input
              v-model="form.services"
              label="Services Description"
              outlined
              type="textarea"
              rows="3"
              hint="Detailed description of transportation services"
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

interface Transporter {
  id: number
  company_name: string
  contact_person: string
  email: string
  phone: string
  address: string
  service_type: string
  coverage_area: string
  fleet_size: number
  license_number: string
  services: string
  created_at: string
}

const loading = ref(false)
const showDialog = ref(false)
const selectedItem = ref<Transporter | null>(null)
const search = ref('')
const serviceTypeFilter = ref('')
const items = ref<Transporter[]>([])

const serviceTypes = [
  'Local Delivery',
  'Long Distance',
  'International',
  'Freight',
  'Express',
  'Specialized',
  'Cold Chain'
]

const form = ref<Partial<Transporter>>({
  company_name: '',
  contact_person: '',
  email: '',
  phone: '',
  address: '',
  service_type: '',
  coverage_area: '',
  fleet_size: 0,
  license_number: '',
  services: ''
})

const pagination = ref({
  rowsPerPage: 10
})

const columns = [
  {
    name: 'company_name',
    required: true,
    label: 'Company Name',
    align: 'left' as const,
    field: 'company_name',
    sortable: true
  },
  {
    name: 'contact_person',
    label: 'Contact Person',
    align: 'left' as const,
    field: 'contact_person',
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
    name: 'service_type',
    label: 'Service Type',
    align: 'left' as const,
    field: 'service_type',
    sortable: true
  },
  {
    name: 'coverage_area',
    label: 'Coverage Area',
    align: 'left' as const,
    field: 'coverage_area'
  },
  {
    name: 'fleet_size',
    label: 'Fleet Size',
    align: 'center' as const,
    field: 'fleet_size',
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
  let filtered = items.value

  if (search.value) {
    filtered = filtered.filter(item =>
      item.company_name.toLowerCase().includes(search.value.toLowerCase()) ||
      item.contact_person.toLowerCase().includes(search.value.toLowerCase()) ||
      item.email.toLowerCase().includes(search.value.toLowerCase()) ||
      item.coverage_area.toLowerCase().includes(search.value.toLowerCase())
    )
  }

  if (serviceTypeFilter.value) {
    filtered = filtered.filter(item => item.service_type === serviceTypeFilter.value)
  }

  return filtered
})

function editItem(item: Transporter) {
  selectedItem.value = item
  form.value = { ...item }
  showDialog.value = true
}

function deleteItem(id: number) {
  items.value = items.value.filter(item => item.id !== id)
}

function saveItem() {
  if (selectedItem.value) {
    // Edit existing
    const index = items.value.findIndex(item => item.id === selectedItem.value?.id)
    if (index !== -1) {
      items.value[index] = { ...items.value[index], ...form.value }
    }
  } else {
    // Add new
    const newItem: Transporter = {
      id: Date.now(),
      ...form.value as Transporter,
      created_at: new Date().toISOString()
    }
    items.value.unshift(newItem)
  }
  
  showDialog.value = false
  resetForm()
}

function resetForm() {
  form.value = {
    company_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    service_type: '',
    coverage_area: '',
    fleet_size: 0,
    license_number: '',
    services: ''
  }
  selectedItem.value = null
}

async function loadItems() {
  loading.value = true
  try {
    // Mock data
    items.value = [
      {
        id: 1,
        company_name: 'Swift Logistics',
        contact_person: 'Robert Brown',
        email: 'robert@swiftlogistics.com',
        phone: '+1-555-1357',
        address: '456 Logistics Way, Transport City, State 24680',
        service_type: 'Long Distance',
        coverage_area: 'National',
        fleet_size: 50,
        license_number: 'TL-2024-001',
        services: 'National trucking, express delivery, freight management',
        created_at: '2024-01-08T13:20:00'
      },
      {
        id: 2,
        company_name: 'City Express Delivery',
        contact_person: 'Lisa Garcia',
        email: 'lisa@cityexpress.com',
        phone: '+1-555-9753',
        address: '123 Quick Delivery St, Metro City, State 97531',
        service_type: 'Local Delivery',
        coverage_area: 'Metropolitan Area',
        fleet_size: 25,
        license_number: 'LD-2024-002',
        services: 'Same-day delivery, courier services, local freight',
        created_at: '2024-01-14T16:45:00'
      }
    ]
  } catch (error) {
    console.error('Failed to load transporters:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadItems()
})
</script>