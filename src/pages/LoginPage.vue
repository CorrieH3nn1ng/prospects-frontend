<template>
  <div class="auth-container">
    <q-card class="auth-card q-pa-lg">
      <q-card-section class="text-center">
        <div class="q-mb-lg">
          <div class="text-h4 text-primary">Prospects</div>
          <div class="text-subtitle2 text-grey-6">Management System</div>
        </div>
      </q-card-section>

      <q-card-section>
        <q-form @submit="handleLogin" class="q-gutter-md">
          <q-input
            v-model="email"
            type="email"
            label="Email"
            outlined
            :rules="[val => !!val || 'Email is required']"
            autocomplete="email"
          >
            <template v-slot:prepend>
              <q-icon name="email" />
            </template>
          </q-input>

          <q-input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            label="Password"
            outlined
            :rules="[val => !!val || 'Password is required']"
            autocomplete="current-password"
          >
            <template v-slot:prepend>
              <q-icon name="lock" />
            </template>
            <template v-slot:append>
              <q-icon
                :name="showPassword ? 'visibility_off' : 'visibility'"
                class="cursor-pointer"
                @click="showPassword = !showPassword"
              />
            </template>
          </q-input>

          <div class="q-mt-lg">
            <q-btn
              type="submit"
              color="primary"
              size="lg"
              class="full-width"
              :loading="loading"
              label="Login"
            />
          </div>

          <!-- Demo login buttons -->
          <div class="q-mt-md row q-gutter-sm">
            <q-btn
              color="secondary"
              outline
              size="md"
              class="col"
              @click="loginAsTestUser"
              label="Company Admin"
            />
            <q-btn
              color="red"
              outline
              size="md"
              class="col"
              @click="loginAsAppAdmin"
              label="System Admin"
            />
          </div>
        </q-form>
      </q-card-section>

      <q-card-section v-if="errorMessage" class="text-center">
        <q-banner class="bg-negative text-white" rounded>
          <template v-slot:avatar>
            <q-icon name="error" />
          </template>
          {{ errorMessage }}
        </q-banner>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'

const router = useRouter()
const $q = useQuasar()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

// Check if already authenticated
onMounted(() => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    router.push('/dashboard')
  }
})

async function handleLogin() {
  if (!email.value || !password.value) {
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    // Make real API call to Laravel backend
    const response = await fetch('http://localhost:8000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Login failed')
    }

    // Store the real JWT token and user data
    localStorage.setItem('auth_token', data.access_token)
    localStorage.setItem('user_data', JSON.stringify(data.user))
    
    $q.notify({
      type: 'positive',
      message: `Welcome back, ${data.user.name}!`,
      position: 'top'
    })
    
    router.push('/dashboard')
    
  } catch (error: any) {
    console.error('Login error:', error)
    errorMessage.value = error.message || 'Login failed. Please check your credentials.'
  } finally {
    loading.value = false
  }
}

function loginAsTestUser() {
  // Create a test user for demo purposes
  const testUser = {
    id: 1,
    name: 'Test Company Admin',
    email: 'company@testcompany.com',
    role: 'company_admin',
    company: {
      id: 1,
      name: 'Test Company Ltd',
      subscription_plan: 'premium'
    },
    branch: {
      id: 1,
      name: 'Main Office',
      code: 'MAIN001'
    }
  }
  
  // Store user data and token
  localStorage.setItem('auth_token', 'demo-jwt-token')
  localStorage.setItem('user_data', JSON.stringify(testUser))
  
  $q.notify({
    type: 'positive',
    message: `Welcome back, ${testUser.name}!`,
    position: 'top'
  })
  
  router.push('/dashboard')
}

function loginAsAppAdmin() {
  // Create a system admin user for demo purposes
  const adminUser = {
    id: 0,
    name: 'System Administrator',
    email: 'admin@system.com',
    role: 'app_admin',
    company: null,
    branch: null
  }
  
  // Store user data and token
  localStorage.setItem('auth_token', 'admin-jwt-token')
  localStorage.setItem('user_data', JSON.stringify(adminUser))
  
  $q.notify({
    type: 'positive',
    message: `Welcome back, ${adminUser.name}!`,
    position: 'top'
  })
  
  router.push('/dashboard')
}
</script>