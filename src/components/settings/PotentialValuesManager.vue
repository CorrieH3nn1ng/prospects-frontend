<template>
  <div class="potential-values-manager">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">Manage Potential Values</div>
        <div class="text-subtitle2 text-grey-6">
          Create and manage potential value ranges for calls
        </div>
      </div>
      <q-btn
        color="primary"
        icon="add"
        label="New Potential Value"
        @click="showCreateDialog = true"
      />
    </div>

    <!-- Potential Values Table -->
    <q-table
      :rows="potentialValues"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      class="potential-values-table"
    >
      <template v-slot:body-cell-min_value="props">
        <q-td :props="props">
          <div v-if="props.row.min_value">
            ${{ Number(props.row.min_value).toLocaleString() }}
          </div>
          <div v-else class="text-grey-6">-</div>
        </q-td>
      </template>

      <template v-slot:body-cell-max_value="props">
        <q-td :props="props">
          <div v-if="props.row.max_value">
            ${{ Number(props.row.max_value).toLocaleString() }}
          </div>
          <div v-else class="text-grey-6">-</div>
        </q-td>
      </template>

      <template v-slot:body-cell-color="props">
        <q-td :props="props">
          <q-chip
            :color="props.row.color"
            text-color="white"
            size="sm"
          >
            {{ props.row.color }}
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
            @click="editPotentialValue(props.row)"
          >
            <q-tooltip>Edit Potential Value</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="negative"
            icon="delete"
            size="sm"
            @click="deletePotentialValue(props.row)"
          >
            <q-tooltip>Delete Potential Value</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- Create/Edit Dialog -->
    <q-dialog v-model="showCreateDialog" persistent>
      <q-card style="min-width: 600px">
        <q-card-section>
          <div class="text-h6">{{ editMode ? 'Edit Potential Value' : 'Create New Potential Value' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="savePotentialValue" class="q-gutter-md">
            <q-input
              v-model="potentialValueForm.name"
              label="Name"
              outlined
              :rules="[val => !!val || 'Name is required']"
              placeholder="e.g., Small Deal, Medium Deal, Large Deal"
            />

            <q-input
              v-model="potentialValueForm.description"
              label="Description"
              outlined
              type="textarea"
              rows="3"
              placeholder="Describe this potential value range"
            />

            <div class="row q-gutter-md">
              <q-input
                v-model.number="potentialValueForm.min_value"
                label="Minimum Value ($)"
                outlined
                type="number"
                min="0"
                step="0.01"
                class="col"
                placeholder="0.00"
              />

              <q-input
                v-model.number="potentialValueForm.max_value"
                label="Maximum Value ($)"
                outlined
                type="number"
                min="0"
                step="0.01"
                class="col"
                placeholder="Leave empty for unlimited"
              />
            </div>

            <q-select
              v-model="potentialValueForm.color"
              :options="colorOptions"
              label="Display Color"
              outlined
              :rules="[val => !!val || 'Color is required']"
            >
              <template v-slot:option="scope">
                <q-item v-bind="scope.itemProps">
                  <q-item-section avatar>
                    <q-chip :color="scope.opt" text-color="white" size="sm">●</q-chip>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ scope.opt }}</q-item-label>
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="closeDialog" />
          <q-btn
            color="primary"
            label="Save"
            @click="savePotentialValue"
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

const potentialValues = ref([])
const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const editMode = ref(false)

const potentialValueForm = ref({
  id: null,
  name: '',
  description: '',
  min_value: null,
  max_value: null,
  color: 'blue'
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
    name: 'description',
    label: 'Description',
    field: 'description',
    sortable: false,
    align: 'left'
  },
  {
    name: 'min_value',
    label: 'Min Value',
    field: 'min_value',
    sortable: true,
    align: 'right'
  },
  {
    name: 'max_value',
    label: 'Max Value',
    field: 'max_value',
    sortable: true,
    align: 'right'
  },
  {
    name: 'color',
    label: 'Color',
    field: 'color',
    sortable: false,
    align: 'center'
  },
  {
    name: 'actions',
    label: 'Actions',
    field: 'actions',
    align: 'center'
  }
]

const colorOptions = [
  'red', 'pink', 'purple', 'deep-purple', 'indigo', 'blue', 'light-blue',
  'cyan', 'teal', 'green', 'light-green', 'lime', 'yellow', 'amber',
  'orange', 'deep-orange', 'brown', 'grey', 'blue-grey'
]

onMounted(() => {
  loadPotentialValues()
})

async function loadPotentialValues() {
  loading.value = true
  
  try {
    const response = await fetch('http://localhost:8000/api/potential-values', {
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
    potentialValues.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading potential values:', error)
    potentialValues.value = []
    $q.notify({
      type: 'negative',
      message: 'Failed to load potential values',
      position: 'top'
    })
  }
  
  loading.value = false
}

function editPotentialValue(potentialValue: any) {
  editMode.value = true
  potentialValueForm.value = { ...potentialValue }
  showCreateDialog.value = true
}

function deletePotentialValue(potentialValue: any) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete "${potentialValue.name}"? This action cannot be undone.`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/potential-values/${potentialValue.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to delete potential value')
      }

      potentialValues.value = potentialValues.value.filter(value => value.id !== potentialValue.id)
      
      $q.notify({
        type: 'positive',
        message: 'Potential value deleted successfully',
        position: 'top'
      })
    } catch (error) {
      console.error('Error deleting potential value:', error)
      $q.notify({
        type: 'negative',
        message: error.message || 'Failed to delete potential value',
        position: 'top'
      })
    }
  })
}

async function savePotentialValue() {
  saving.value = true
  
  try {
    // Validate min/max values
    if (potentialValueForm.value.min_value && potentialValueForm.value.max_value && 
        potentialValueForm.value.max_value <= potentialValueForm.value.min_value) {
      throw new Error('Maximum value must be greater than minimum value')
    }

    const potentialValueData = {
      name: potentialValueForm.value.name,
      description: potentialValueForm.value.description,
      min_value: potentialValueForm.value.min_value,
      max_value: potentialValueForm.value.max_value,
      color: potentialValueForm.value.color
    }

    if (editMode.value) {
      const response = await fetch(`http://localhost:8000/api/potential-values/${potentialValueForm.value.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(potentialValueData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to update potential value')
      }

      $q.notify({
        type: 'positive',
        message: 'Potential value updated successfully',
        position: 'top'
      })
    } else {
      const response = await fetch('http://localhost:8000/api/potential-values', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(potentialValueData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to create potential value')
      }

      $q.notify({
        type: 'positive',
        message: 'Potential value created successfully',
        position: 'top'
      })
    }
    
    await loadPotentialValues()
    
  } catch (error) {
    console.error('Error saving potential value:', error)
    let errorMessage = 'Failed to save potential value'
    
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
  potentialValueForm.value = {
    id: null,
    name: '',
    description: '',
    min_value: null,
    max_value: null,
    color: 'blue'
  }
}
</script>

<style scoped>
.potential-values-table {
  box-shadow: 0 1px 5px rgba(0,0,0,0.2), 0 2px 2px rgba(0,0,0,0.14), 0 3px 1px -2px rgba(0,0,0,0.12);
}
</style>