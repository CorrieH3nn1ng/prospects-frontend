<template>
  <div class="user-profile">
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5">User Profile</div>
        <div class="text-subtitle2 text-grey-6">
          Update your personal information and password
        </div>
      </div>
    </div>

    <div class="row q-gutter-lg">
      <!-- Profile Information -->
      <q-card flat bordered class="col-md-5 col-12">
        <q-card-section>
          <div class="text-h6">Profile Information</div>
          <div class="text-caption text-grey-6 q-mb-md">
            Update your account's profile information and email address.
          </div>

          <q-form @submit="updateProfile" class="q-gutter-md">
            <q-input
              v-model="profileForm.name"
              label="Full Name"
              outlined
              :rules="[val => !!val || 'Name is required']"
            />

            <q-input
              v-model="profileForm.email"
              label="Email Address"
              type="email"
              outlined
              :rules="[
                val => !!val || 'Email is required',
                val => /.+@.+\..+/.test(val) || 'Email must be valid'
              ]"
            />

            <q-input
              v-model="profileForm.phone"
              label="Phone Number"
              outlined
              placeholder="Optional"
            />

            <q-input
              v-model="profileForm.designation"
              label="Job Title/Designation"
              outlined
              placeholder="Optional"
            />

            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn
                flat
                label="Cancel"
                @click="resetProfileForm"
              />
              <q-btn
                color="primary"
                label="Update Profile"
                type="submit"
                :loading="updatingProfile"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>

      <!-- Change Password -->
      <q-card flat bordered class="col-md-5 col-12">
        <q-card-section>
          <div class="text-h6">Change Password</div>
          <div class="text-caption text-grey-6 q-mb-md">
            Ensure your account is using a long, random password to stay secure.
          </div>

          <q-form @submit="updatePassword" class="q-gutter-md">
            <q-input
              v-model="passwordForm.current_password"
              label="Current Password"
              type="password"
              outlined
              :rules="[val => !!val || 'Current password is required']"
            />

            <q-input
              v-model="passwordForm.password"
              label="New Password"
              type="password"
              outlined
              :rules="[
                val => !!val || 'New password is required',
                val => val.length >= 8 || 'Password must be at least 8 characters'
              ]"
            />

            <q-input
              v-model="passwordForm.password_confirmation"
              label="Confirm New Password"
              type="password"
              outlined
              :rules="[
                val => !!val || 'Password confirmation is required',
                val => val === passwordForm.password || 'Passwords must match'
              ]"
            />

            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn
                flat
                label="Cancel"
                @click="resetPasswordForm"
              />
              <q-btn
                color="primary"
                label="Update Password"
                type="submit"
                :loading="updatingPassword"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </div>

    <!-- Account Information -->
    <q-card flat bordered class="q-mt-lg">
      <q-card-section>
        <div class="text-h6">Account Information</div>
        <div class="text-caption text-grey-6 q-mb-md">
          View your account details and company information.
        </div>

        <div class="row q-gutter-md">
          <div class="col-md-3 col-12">
            <q-input
              :model-value="currentUser?.role || ''"
              label="Role"
              outlined
              readonly
            />
          </div>

          <div class="col-md-3 col-12" v-if="currentUser?.company">
            <q-input
              :model-value="currentUser.company.name || ''"
              label="Company"
              outlined
              readonly
            />
          </div>

          <div class="col-md-3 col-12" v-if="currentUser?.branch">
            <q-input
              :model-value="currentUser.branch.name || ''"
              label="Branch"
              outlined
              readonly
            />
          </div>

          <div class="col-md-3 col-12">
            <q-input
              :model-value="formatDate(currentUser?.created_at)"
              label="Member Since"
              outlined
              readonly
            />
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

const currentUser = ref<any>(null)
const updatingProfile = ref(false)
const updatingPassword = ref(false)

const profileForm = ref({
  name: '',
  email: '',
  phone: '',
  designation: ''
})

const passwordForm = ref({
  current_password: '',
  password: '',
  password_confirmation: ''
})

onMounted(() => {
  loadUserData()
})

function loadUserData() {
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      currentUser.value = JSON.parse(userData)
      // Populate form with current user data
      profileForm.value.name = currentUser.value.name || ''
      profileForm.value.email = currentUser.value.email || ''
      profileForm.value.phone = currentUser.value.phone || ''
      profileForm.value.designation = currentUser.value.designation || ''
    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }
}

async function updateProfile() {
  updatingProfile.value = true
  
  try {
    const response = await fetch(`http://localhost:8000/api/users/${currentUser.value.id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: profileForm.value.name,
        email: profileForm.value.email,
        phone: profileForm.value.phone,
        designation: profileForm.value.designation
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || errorData.message || 'Failed to update profile')
    }

    const updatedUser = await response.json()
    
    // Update localStorage with new user data
    localStorage.setItem('user_data', JSON.stringify(updatedUser))
    currentUser.value = updatedUser
    
    $q.notify({
      type: 'positive',
      message: 'Profile updated successfully',
      position: 'top'
    })
  } catch (error) {
    console.error('Error updating profile:', error)
    $q.notify({
      type: 'negative',
      message: error.message || 'Failed to update profile',
      position: 'top'
    })
  }
  
  updatingProfile.value = false
}

async function updatePassword() {
  updatingPassword.value = true
  
  try {
    const response = await fetch(`http://localhost:8000/api/users/${currentUser.value.id}/password`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        current_password: passwordForm.value.current_password,
        password: passwordForm.value.password,
        password_confirmation: passwordForm.value.password_confirmation
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || errorData.message || 'Failed to update password')
    }
    
    resetPasswordForm()
    
    $q.notify({
      type: 'positive',
      message: 'Password updated successfully',
      position: 'top'
    })
  } catch (error) {
    console.error('Error updating password:', error)
    $q.notify({
      type: 'negative',
      message: error.message || 'Failed to update password',
      position: 'top'
    })
  }
  
  updatingPassword.value = false
}

function resetProfileForm() {
  loadUserData()
}

function resetPasswordForm() {
  passwordForm.value = {
    current_password: '',
    password: '',
    password_confirmation: ''
  }
}

function formatDate(dateString: string) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString()
}
</script>

<style scoped>
.user-profile {
  max-width: 1200px;
}
</style>