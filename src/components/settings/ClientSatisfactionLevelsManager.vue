<template>
  <div class="client-satisfaction-levels-manager">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">Manage Client Satisfaction Levels</div>
        <div class="text-subtitle2 text-grey-6">
          Create and manage client satisfaction level options for calls
        </div>
      </div>
      <q-btn
        color="primary"
        icon="add"
        label="New Satisfaction Level"
        @click="showCreateDialog = true"
      />
    </div>

    <!-- Client Satisfaction Levels Table -->
    <q-table
      :rows="satisfactionLevels"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      class="satisfaction-levels-table"
    >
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
            @click="editSatisfactionLevel(props.row)"
          >
            <q-tooltip>Edit Satisfaction Level</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="negative"
            icon="delete"
            size="sm"
            @click="deleteSatisfactionLevel(props.row)"
          >
            <q-tooltip>Delete Satisfaction Level</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- Create/Edit Dialog -->
    <q-dialog v-model="showCreateDialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ editMode ? 'Edit Satisfaction Level' : 'Create New Satisfaction Level' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="saveSatisfactionLevel" class="q-gutter-md">
            <q-input
              v-model="satisfactionLevelForm.name"
              label="Satisfaction Level Name"
              outlined
              :rules="[val => !!val || 'Name is required']"
              placeholder="e.g., Very Satisfied, Satisfied, Neutral, Dissatisfied"
            />

            <q-input
              v-model="satisfactionLevelForm.description"
              label="Description"
              outlined
              type="textarea"
              rows="3"
              placeholder="Describe when to use this satisfaction level"
            />

            <div class="row q-gutter-md">
              <q-input
                v-model.number="satisfactionLevelForm.value"
                label="Numeric Value (1-10)"
                outlined
                type="number"
                min="1"
                max="10"
                class="col"
                :rules="[val => !!val || 'Value is required', val => val >= 1 && val <= 10 || 'Value must be between 1-10']"
                hint="1 = Very Dissatisfied, 10 = Very Satisfied"
              />

              <q-select
                v-model="satisfactionLevelForm.color"
                :options="colorOptions"
                label="Display Color"
                outlined
                :rules="[val => !!val || 'Color is required']"
                class="col"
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
            </div>
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="closeDialog" />
          <q-btn
            color="primary"
            label="Save"
            @click="saveSatisfactionLevel"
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

const satisfactionLevels = ref([])
const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const editMode = ref(false)

const satisfactionLevelForm = ref({
  id: null,
  name: '',
  description: '',
  value: 1,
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
    name: 'value',
    label: 'Value',
    field: 'value',
    sortable: true,
    align: 'center'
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
  loadSatisfactionLevels()
})

async function loadSatisfactionLevels() {
  loading.value = true
  
  try {
    const response = await fetch('http://localhost:8000/api/client-satisfaction-levels', {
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
    satisfactionLevels.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading satisfaction levels:', error)
    satisfactionLevels.value = []
    $q.notify({
      type: 'negative',
      message: 'Failed to load satisfaction levels',
      position: 'top'
    })
  }
  
  loading.value = false
}

function editSatisfactionLevel(satisfactionLevel: any) {
  editMode.value = true
  satisfactionLevelForm.value = { ...satisfactionLevel }
  showCreateDialog.value = true
}

function deleteSatisfactionLevel(satisfactionLevel: any) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete "${satisfactionLevel.name}"? This action cannot be undone.`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/client-satisfaction-levels/${satisfactionLevel.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to delete satisfaction level')
      }

      satisfactionLevels.value = satisfactionLevels.value.filter(level => level.id !== satisfactionLevel.id)
      
      $q.notify({
        type: 'positive',
        message: 'Satisfaction level deleted successfully',
        position: 'top'
      })
    } catch (error) {
      console.error('Error deleting satisfaction level:', error)
      $q.notify({
        type: 'negative',
        message: error.message || 'Failed to delete satisfaction level',
        position: 'top'
      })
    }
  })
}

async function saveSatisfactionLevel() {
  saving.value = true
  
  try {
    const satisfactionLevelData = {
      name: satisfactionLevelForm.value.name,
      description: satisfactionLevelForm.value.description,
      value: satisfactionLevelForm.value.value,
      color: satisfactionLevelForm.value.color
    }

    if (editMode.value) {
      const response = await fetch(`http://localhost:8000/api/client-satisfaction-levels/${satisfactionLevelForm.value.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(satisfactionLevelData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to update satisfaction level')
      }

      $q.notify({
        type: 'positive',
        message: 'Satisfaction level updated successfully',
        position: 'top'
      })
    } else {
      const response = await fetch('http://localhost:8000/api/client-satisfaction-levels', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(satisfactionLevelData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to create satisfaction level')
      }

      $q.notify({
        type: 'positive',
        message: 'Satisfaction level created successfully',
        position: 'top'
      })
    }
    
    await loadSatisfactionLevels()
    
  } catch (error) {
    console.error('Error saving satisfaction level:', error)
    let errorMessage = 'Failed to save satisfaction level'
    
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
  satisfactionLevelForm.value = {
    id: null,
    name: '',
    description: '',
    value: 1,
    color: 'blue'
  }
}
</script>

<style scoped>
.satisfaction-levels-table {
  box-shadow: 0 1px 5px rgba(0,0,0,0.2), 0 2px 2px rgba(0,0,0,0.14), 0 3px 1px -2px rgba(0,0,0,0.12);
}
</style>