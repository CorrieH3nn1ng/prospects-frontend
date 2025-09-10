<template>
  <q-card class="full-width full-height">
    <q-card-section>
      <div class="text-h6">{{ quote ? 'Edit Quote' : 'New Quote' }}</div>
    </q-card-section>

    <q-card-section class="q-pt-none">
      <q-form @submit="handleSubmit" class="q-gutter-md">
        <!-- Quote Header -->
        <div class="row q-gutter-md">
          <q-input
            v-model="form.client_name"
            label="Client Name *"
            outlined
            class="col"
            :rules="[val => !!val || 'Client name is required']"
          />
          
          <q-input
            v-model="form.client_email"
            label="Client Email *"
            outlined
            type="email"
            class="col"
            :rules="[val => !!val || 'Client email is required']"
          />
        </div>

        <div class="row q-gutter-md">
          <q-select
            v-model="form.status"
            :options="statusOptions"
            label="Status *"
            outlined
            class="col"
            :rules="[val => !!val || 'Status is required']"
          />
          
          <q-input
            v-model="form.valid_until"
            label="Valid Until"
            outlined
            type="date"
            class="col"
          />
        </div>

        <!-- Quote Items -->
        <div class="q-mt-lg">
          <div class="row items-center q-mb-md">
            <div class="text-h6">Quote Items</div>
            <q-space />
            <q-btn
              color="primary"
              icon="add"
              label="Add Item"
              @click="addItem"
              flat
            />
          </div>

          <q-table
            :rows="form.items"
            :columns="itemColumns"
            row-key="id"
            flat
            hide-pagination
            :pagination="{ rowsPerPage: 0 }"
          >
            <template v-slot:body="props">
              <q-tr :props="props">
                <q-td key="description" :props="props">
                  <q-input
                    v-model="props.row.description"
                    dense
                    outlined
                    @input="calculateItemTotal(props.row)"
                  />
                </q-td>
                <q-td key="quantity" :props="props">
                  <q-input
                    v-model.number="props.row.quantity"
                    type="number"
                    dense
                    outlined
                    @input="calculateItemTotal(props.row)"
                  />
                </q-td>
                <q-td key="unit_price" :props="props">
                  <q-input
                    v-model.number="props.row.unit_price"
                    type="number"
                    step="0.01"
                    dense
                    outlined
                    @input="calculateItemTotal(props.row)"
                  />
                </q-td>
                <q-td key="total" :props="props">
                  ${{ props.row.total?.toLocaleString() || '0.00' }}
                </q-td>
                <q-td key="actions" :props="props">
                  <q-btn
                    flat
                    round
                    icon="delete"
                    color="negative"
                    @click="removeItem(props.rowIndex)"
                  />
                </q-td>
              </q-tr>
            </template>
          </q-table>

          <div class="row justify-end q-mt-md">
            <div class="text-h6">
              Total: ${{ calculateGrandTotal().toLocaleString() }}
            </div>
          </div>
        </div>

        <div class="row justify-end q-gutter-sm q-mt-lg">
          <q-btn
            label="Cancel"
            color="grey"
            flat
            @click="$emit('cancel')"
          />
          <q-btn
            type="submit"
            label="Save Quote"
            color="primary"
          />
        </div>
      </q-form>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface QuoteItem {
  id?: number
  description: string
  quantity: number
  unit_price: number
  total: number
}

interface Quote {
  id?: number
  quote_number?: string
  client_name: string
  client_email: string
  total: number
  status: string
  valid_until: string
  created_at?: string
  items: QuoteItem[]
}

interface Props {
  quote?: Quote | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  save: [quote: Partial<Quote>]
  cancel: []
}>()

const statusOptions = [
  'Draft',
  'Sent',
  'Accepted',
  'Rejected',
  'Expired'
]

const itemColumns = [
  {
    name: 'description',
    label: 'Description',
    align: 'left' as const,
    field: 'description'
  },
  {
    name: 'quantity',
    label: 'Qty',
    align: 'center' as const,
    field: 'quantity'
  },
  {
    name: 'unit_price',
    label: 'Unit Price',
    align: 'right' as const,
    field: 'unit_price'
  },
  {
    name: 'total',
    label: 'Total',
    align: 'right' as const,
    field: 'total'
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center' as const,
    field: 'actions'
  }
]

const form = ref<Partial<Quote>>({
  client_name: '',
  client_email: '',
  status: 'Draft',
  valid_until: '',
  total: 0,
  items: []
})

watch(() => props.quote, (newQuote) => {
  if (newQuote) {
    form.value = { 
      ...newQuote,
      items: newQuote.items?.map((item, index) => ({ ...item, id: index + 1 })) || []
    }
    // Format date for input
    if (form.value.valid_until) {
      const date = new Date(form.value.valid_until)
      form.value.valid_until = date.toISOString().split('T')[0]
    }
  } else {
    // Reset form for new quote
    form.value = {
      client_name: '',
      client_email: '',
      status: 'Draft',
      valid_until: '',
      total: 0,
      items: []
    }
    addItem() // Add one default item
  }
}, { immediate: true })

function addItem() {
  if (!form.value.items) form.value.items = []
  
  form.value.items.push({
    id: form.value.items.length + 1,
    description: '',
    quantity: 1,
    unit_price: 0,
    total: 0
  })
}

function removeItem(index: number) {
  if (form.value.items) {
    form.value.items.splice(index, 1)
  }
}

function calculateItemTotal(item: QuoteItem) {
  item.total = item.quantity * item.unit_price
}

function calculateGrandTotal() {
  if (!form.value.items) return 0
  return form.value.items.reduce((sum, item) => sum + item.total, 0)
}

function handleSubmit() {
  form.value.total = calculateGrandTotal()
  emit('save', form.value)
}
</script>