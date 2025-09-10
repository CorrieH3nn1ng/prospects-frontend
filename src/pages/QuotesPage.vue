<template>
  <q-page class="main-content">
    <div class="row items-center q-mb-md">
      <div class="text-h5 text-weight-bold">Quotes Management</div>
      <q-space />
      <q-btn
        color="primary"
        icon="add"
        label="New Quote"
        @click="showNewQuoteDialog = true"
      />
    </div>

    <!-- Filters -->
    <q-card class="q-mb-md">
      <q-card-section>
        <div class="row q-gutter-md items-end">
          <q-input
            v-model="filters.search"
            label="Search quotes..."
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
          
          <q-btn
            color="primary"
            icon="filter_list"
            label="Filter"
            @click="applyFilters"
            class="col-md-1 col-12"
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- Quotes Table -->
    <q-table
      :rows="filteredQuotes"
      :columns="columns"
      row-key="id"
      :loading="loading"
      :pagination="pagination"
      @request="onRequest"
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
      
      <template v-slot:body-cell-total="props">
        <q-td :props="props">
          ${{ props.value.toLocaleString() }}
        </q-td>
      </template>
      
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            icon="visibility"
            color="info"
            @click="viewQuote(props.row)"
          />
          <q-btn
            flat
            round
            icon="edit"
            color="primary"
            @click="editQuote(props.row)"
          />
          <q-btn
            flat
            round
            icon="delete"
            color="negative"
            @click="deleteQuote(props.row.id)"
          />
        </q-td>
      </template>
    </q-table>

    <!-- New/Edit Quote Dialog -->
    <q-dialog v-model="showNewQuoteDialog" persistent maximized>
      <QuoteForm
        :quote="selectedQuote"
        @save="saveQuote"
        @cancel="showNewQuoteDialog = false"
      />
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import QuoteForm from '../components/quotes/QuoteForm.vue'

interface Quote {
  id: number
  quote_number: string
  client_name: string
  client_email: string
  total: number
  status: string
  valid_until: string
  created_at: string
  items: QuoteItem[]
}

interface QuoteItem {
  id?: number
  description: string
  quantity: number
  unit_price: number
  total: number
}

const loading = ref(false)
const showNewQuoteDialog = ref(false)
const selectedQuote = ref<Quote | null>(null)
const quotes = ref<Quote[]>([])

const filters = ref({
  search: '',
  status: null
})

const statusOptions = [
  'Draft',
  'Sent',
  'Accepted',
  'Rejected',
  'Expired'
]

const pagination = ref({
  sortBy: 'created_at',
  descending: true,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0
})

const columns = [
  {
    name: 'quote_number',
    required: true,
    label: 'Quote #',
    align: 'left' as const,
    field: 'quote_number',
    sortable: true
  },
  {
    name: 'client_name',
    label: 'Client',
    align: 'left' as const,
    field: 'client_name',
    sortable: true
  },
  {
    name: 'total',
    label: 'Total',
    align: 'right' as const,
    field: 'total',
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
    name: 'valid_until',
    label: 'Valid Until',
    align: 'left' as const,
    field: 'valid_until',
    sortable: true,
    format: (val: string) => new Date(val).toLocaleDateString()
  },
  {
    name: 'created_at',
    label: 'Created',
    align: 'left' as const,
    field: 'created_at',
    sortable: true,
    format: (val: string) => new Date(val).toLocaleDateString()
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center' as const,
    field: 'actions'
  }
]

const filteredQuotes = computed(() => {
  return quotes.value.filter(quote => {
    const matchesSearch = !filters.value.search || 
      quote.quote_number.toLowerCase().includes(filters.value.search.toLowerCase()) ||
      quote.client_name.toLowerCase().includes(filters.value.search.toLowerCase())
    
    const matchesStatus = !filters.value.status || quote.status === filters.value.status
    
    return matchesSearch && matchesStatus
  })
})

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    'Draft': 'grey',
    'Sent': 'blue',
    'Accepted': 'green',
    'Rejected': 'red',
    'Expired': 'orange'
  }
  return colors[status] || 'grey'
}

function onRequest(props: any) {
  pagination.value = props.pagination
  loadQuotes()
}

function applyFilters() {
  loadQuotes()
}

function viewQuote(quote: Quote) {
  // Navigate to quote view page or open in modal
  console.log('View quote:', quote)
}

function editQuote(quote: Quote) {
  selectedQuote.value = quote
  showNewQuoteDialog.value = true
}

function deleteQuote(id: number) {
  quotes.value = quotes.value.filter(quote => quote.id !== id)
}

function saveQuote(quoteData: Partial<Quote>) {
  if (selectedQuote.value) {
    // Edit existing quote
    const index = quotes.value.findIndex(quote => quote.id === selectedQuote.value?.id)
    if (index !== -1) {
      quotes.value[index] = { ...quotes.value[index], ...quoteData }
    }
  } else {
    // Add new quote
    const newQuote: Quote = {
      id: Date.now(),
      quote_number: `QT-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
      ...quoteData as Quote,
      created_at: new Date().toISOString()
    }
    quotes.value.unshift(newQuote)
  }
  
  showNewQuoteDialog.value = false
  selectedQuote.value = null
}

async function loadQuotes() {
  loading.value = true
  try {
    // Mock data for now
    quotes.value = [
      {
        id: 1,
        quote_number: 'QT-2024-001',
        client_name: 'ABC Corporation',
        client_email: 'contact@abc.com',
        total: 15000,
        status: 'Sent',
        valid_until: '2024-02-15',
        created_at: '2024-01-15T10:00:00',
        items: [
          {
            id: 1,
            description: 'Web Development',
            quantity: 1,
            unit_price: 10000,
            total: 10000
          },
          {
            id: 2,
            description: 'SEO Setup',
            quantity: 1,
            unit_price: 5000,
            total: 5000
          }
        ]
      },
      {
        id: 2,
        quote_number: 'QT-2024-002',
        client_name: 'XYZ Ltd',
        client_email: 'info@xyz.com',
        total: 25000,
        status: 'Draft',
        valid_until: '2024-02-20',
        created_at: '2024-01-18T14:30:00',
        items: [
          {
            id: 3,
            description: 'E-commerce Platform',
            quantity: 1,
            unit_price: 25000,
            total: 25000
          }
        ]
      }
    ]
    
    pagination.value.rowsNumber = quotes.value.length
  } catch (error) {
    console.error('Failed to load quotes:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadQuotes()
})
</script>