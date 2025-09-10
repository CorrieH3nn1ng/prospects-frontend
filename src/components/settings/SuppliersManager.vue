<template>
  <div>
    <div class="row items-center q-mb-lg">
      <div class="text-h5">Suppliers Management</div>
      <q-space />
      <q-btn
        color="primary"
        icon="add"
        label="New Supplier"
        @click="showDialog = true, selectedItem = null"
      />
    </div>

    <!-- Search and Filters -->
    <q-card class="q-mb-lg">
      <q-card-section>
        <div class="row q-gutter-md">
          <q-input
            v-model="search"
            label="Search suppliers..."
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
            v-model="categoryFilter"
            :options="categories"
            label="Category"
            outlined
            dense
            clearable
            class="col-md-3 col-12"
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- Suppliers Table -->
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

    <!-- Supplier Dialog -->
    <q-dialog v-model="showDialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ selectedItem ? 'Edit Supplier' : 'New Supplier' }}</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="saveItem" class="q-gutter-md">
            <q-input
              v-model="form.company_name"
              label="Company Name *"
              outlined
              :rules="[val => !!val || 'Company name is required']"
            />

            <q-input
              v-model="form.contact_person"
              label="Contact Person *"
              outlined
              :rules="[val => !!val || 'Contact person is required']"
            />

            <q-input
              v-model="form.email"
              label="Email *"
              outlined
              type="email"
              :rules="[val => !!val || 'Email is required']"
            />

            <q-input
              v-model="form.phone"
              label="Phone Number"
              outlined
              type="tel"
            />

            <q-input
              v-model="form.address"
              label="Address"
              outlined
              type="textarea"
              rows="3"
            />

            <q-select
              v-model="form.category"
              :options="categories"
              label="Category *"
              outlined
              :rules="[val => !!val || 'Category is required']"
            />

            <q-input
              v-model="form.services"
              label="Services/Products"
              outlined
              type="textarea"
              rows="2"
              hint="Describe what this supplier provides"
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

interface Supplier {
  id: number
  company_name: string
  contact_person: string
  email: string
  phone: string
  address: string
  category: string
  services: string
  created_at: string
}

const loading = ref(false)
const showDialog = ref(false)
const selectedItem = ref<Supplier | null>(null)
const search = ref('')
const categoryFilter = ref('')
const items = ref<Supplier[]>([])

const categories = [
  'Raw Materials',
  'Manufacturing',
  'Technology',
  'Services',
  'Logistics',
  'Equipment',
  'Other'
]

const form = ref<Partial<Supplier>>({
  company_name: '',
  contact_person: '',
  email: '',
  phone: '',
  address: '',
  category: '',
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
    name: 'phone',
    label: 'Phone',
    align: 'left' as const,
    field: 'phone'
  },
  {
    name: 'category',
    label: 'Category',
    align: 'left' as const,
    field: 'category',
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
      item.services.toLowerCase().includes(search.value.toLowerCase())
    )
  }

  if (categoryFilter.value) {
    filtered = filtered.filter(item => item.category === categoryFilter.value)
  }

  return filtered
})

function editItem(item: Supplier) {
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
    const newItem: Supplier = {
      id: Date.now(),
      ...form.value as Supplier,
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
    category: '',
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
        company_name: 'Global Materials Inc',
        contact_person: 'Mike Johnson',
        email: 'mike@globalmaterials.com',
        phone: '+1-555-7890',
        address: '789 Supply Chain Dr, Industrial City, State 45678',
        category: 'Raw Materials',
        services: 'Steel, aluminum, and composite materials supply',
        created_at: '2024-01-10T09:00:00'
      },
      {
        id: 2,
        company_name: 'TechServ Solutions',
        contact_person: 'Sarah Wilson',
        email: 'sarah@techserv.com',
        phone: '+1-555-2468',
        address: '321 Tech Park Blvd, Innovation City, State 13579',
        category: 'Technology',
        services: 'IT infrastructure, cloud services, software development',
        created_at: '2024-01-12T11:15:00'
      }
    ]
  } catch (error) {
    console.error('Failed to load suppliers:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadItems()
})
</script>