<template>
  <div class="client-moods-manager">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">Manage Client Moods</div>
        <div class="text-subtitle2 text-grey-6">
          Create and manage client mood options for calls
        </div>
      </div>
      <q-btn
        color="primary"
        icon="add"
        label="New Client Mood"
        @click="showCreateDialog = true"
      />
    </div>

    <!-- Client Moods Table -->
    <q-table
      :rows="clientMoods"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      class="client-moods-table"
    >
      <template v-slot:body-cell-emoji="props">
        <q-td :props="props">
          <div class="text-h6">{{ props.row.emoji }}</div>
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
            @click="editClientMood(props.row)"
          >
            <q-tooltip>Edit Client Mood</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            color="negative"
            icon="delete"
            size="sm"
            @click="deleteClientMood(props.row)"
          >
            <q-tooltip>Delete Client Mood</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- Create/Edit Dialog -->
    <q-dialog v-model="showCreateDialog" persistent>
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ editMode ? 'Edit Client Mood' : 'Create New Client Mood' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-form @submit="saveClientMood" class="q-gutter-md">
            <q-input
              v-model="clientMoodForm.name"
              label="Mood Name"
              outlined
              :rules="[val => !!val || 'Name is required']"
              placeholder="e.g., Very Happy, Happy, Neutral, Unhappy"
            />

            <q-input
              v-model="clientMoodForm.description"
              label="Description"
              outlined
              type="textarea"
              rows="3"
              placeholder="Describe when to use this mood option"
            />

            <div class="row q-gutter-md">
              <div class="col">
                <q-input
                  v-model="clientMoodForm.emoji"
                  label="Emoji *"
                  outlined
                  :rules="[val => !!val || 'Emoji is required']"
                  placeholder="😊"
                  hint="Click on an emoji below or type your own"
                  maxlength="2"
                />
                <div class="q-mt-sm">
                  <div class="text-caption text-grey-6 q-mb-xs">Common mood emojis:</div>
                  <div class="emoji-selector">
                    <q-btn
                      v-for="emoji in commonEmojis"
                      :key="emoji"
                      flat
                      dense
                      :label="emoji"
                      @click="clientMoodForm.emoji = emoji"
                      class="emoji-btn"
                    />
                  </div>
                </div>
              </div>

              <q-input
                v-model.number="clientMoodForm.value"
                label="Numeric Value (1-10) *"
                outlined
                type="number"
                min="1"
                max="10"
                class="col"
                :rules="[val => !!val || 'Value is required', val => val >= 1 && val <= 10 || 'Value must be between 1-10']"
                hint="1 = Very Sad, 10 = Very Happy"
              />
            </div>

            <q-select
              v-model="clientMoodForm.color"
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
            @click="saveClientMood"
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

const clientMoods = ref([])
const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const editMode = ref(false)

const clientMoodForm = ref({
  id: null,
  name: '',
  description: '',
  emoji: '',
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
    name: 'emoji',
    label: 'Emoji',
    field: 'emoji',
    sortable: false,
    align: 'center'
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

const commonEmojis = [
  '😡', '😠', '🙁', '😐', '😊', '😄', '🤩', '😍', '🥰', '🤗',
  '😢', '😭', '😤', '😕', '🙂', '😃', '😆', '🤭', '💖', '✨'
]

onMounted(() => {
  loadClientMoods()
})

async function loadClientMoods() {
  loading.value = true
  
  try {
    const response = await fetch('http://localhost:8000/api/client-moods', {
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
    clientMoods.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading client moods:', error)
    clientMoods.value = []
    $q.notify({
      type: 'negative',
      message: 'Failed to load client moods',
      position: 'top'
    })
  }
  
  loading.value = false
}

function editClientMood(clientMood: any) {
  editMode.value = true
  clientMoodForm.value = { ...clientMood }
  showCreateDialog.value = true
}

function deleteClientMood(clientMood: any) {
  $q.dialog({
    title: 'Confirm Delete',
    message: `Are you sure you want to delete "${clientMood.name}"? This action cannot be undone.`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/client-moods/${clientMood.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to delete client mood')
      }

      clientMoods.value = clientMoods.value.filter(mood => mood.id !== clientMood.id)
      
      $q.notify({
        type: 'positive',
        message: 'Client mood deleted successfully',
        position: 'top'
      })
    } catch (error) {
      console.error('Error deleting client mood:', error)
      $q.notify({
        type: 'negative',
        message: error.message || 'Failed to delete client mood',
        position: 'top'
      })
    }
  })
}

async function saveClientMood() {
  saving.value = true
  
  try {
    const clientMoodData = {
      name: clientMoodForm.value.name,
      description: clientMoodForm.value.description,
      emoji: clientMoodForm.value.emoji,
      value: clientMoodForm.value.value,
      color: clientMoodForm.value.color
    }

    if (editMode.value) {
      const response = await fetch(`http://localhost:8000/api/client-moods/${clientMoodForm.value.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(clientMoodData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to update client mood')
      }

      $q.notify({
        type: 'positive',
        message: 'Client mood updated successfully',
        position: 'top'
      })
    } else {
      const response = await fetch('http://localhost:8000/api/client-moods', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(clientMoodData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.message || 'Failed to create client mood')
      }

      $q.notify({
        type: 'positive',
        message: 'Client mood created successfully',
        position: 'top'
      })
    }
    
    await loadClientMoods()
    
  } catch (error) {
    console.error('Error saving client mood:', error)
    let errorMessage = 'Failed to save client mood'
    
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
  clientMoodForm.value = {
    id: null,
    name: '',
    description: '',
    emoji: '',
    value: 1,
    color: 'blue'
  }
}
</script>

<style scoped>
.client-moods-table {
  box-shadow: 0 1px 5px rgba(0,0,0,0.2), 0 2px 2px rgba(0,0,0,0.14), 0 3px 1px -2px rgba(0,0,0,0.12);
}

.emoji-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 280px;
}

.emoji-btn {
  min-width: 35px;
  padding: 4px 8px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 16px;
}

.emoji-btn:hover {
  background-color: #f5f5f5;
  border-color: #1976d2;
}
</style>