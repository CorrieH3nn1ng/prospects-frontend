<template>
  <q-page class="main-content compact-layout">
    <div class="row items-center q-mb-md">
      <div class="text-h5 text-weight-bold">User Profile</div>
      <q-space />
      <q-chip :color="getRoleColor(user?.role)" text-color="white" class="q-ml-sm" size="sm">
        {{ getRoleLabel(user?.role) }}
      </q-chip>
    </div>

    <div class="row q-gutter-md">
      <!-- Profile Information -->
      <div class="col-md-6 col-12">
        <q-card class="profile-card">
          <q-card-section class="q-pa-md">
            <div class="text-h6 q-mb-sm">
              <q-icon name="person" class="q-mr-sm" />
              Personal Information
            </div>
            
            <q-form @submit="updateProfile" class="q-gutter-sm">
              <q-input
                v-model="profileForm.firstName"
                label="First Name *"
                outlined
                :rules="[val => !!val || 'First name is required']"
              />
              
              <q-input
                v-model="profileForm.lastName"
                label="Last Name *"
                outlined
                :rules="[val => !!val || 'Last name is required']"
              />
              
              <q-input
                v-model="profileForm.email"
                label="Email Address *"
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
                placeholder="+1-555-0123"
              />
              
              <q-input
                v-model="profileForm.jobTitle"
                label="Job Title"
                outlined
                placeholder="Sales Manager, Account Executive, etc."
              />
              
              <q-input
                v-model="profileForm.department"
                label="Department"
                outlined
                placeholder="Sales, Marketing, Operations, etc."
              />

              <div class="row justify-end q-gutter-sm q-pt-md">
                <q-btn
                  type="submit"
                  label="Update Profile"
                  color="primary"
                  :loading="profileLoading"
                />
              </div>
            </q-form>
          </q-card-section>
        </q-card>
      </div>

      <!-- Security Settings -->
      <div class="col-md-6 col-12">
        <q-card class="security-card">
          <q-card-section class="q-pa-md">
            <div class="text-h6 q-mb-sm">
              <q-icon name="security" class="q-mr-sm" />
              Security Settings
            </div>
            
            <q-form @submit="changePassword" class="q-gutter-sm">
              <q-input
                v-model="passwordForm.currentPassword"
                label="Current Password *"
                type="password"
                outlined
                :rules="[val => !!val || 'Current password is required']"
              />
              
              <q-input
                v-model="passwordForm.newPassword"
                label="New Password *"
                type="password"
                outlined
                :rules="[
                  val => !!val || 'New password is required',
                  val => val.length >= 8 || 'Password must be at least 8 characters',
                  val => /(?=.*[a-z])/.test(val) || 'Password must contain at least one lowercase letter',
                  val => /(?=.*[A-Z])/.test(val) || 'Password must contain at least one uppercase letter',
                  val => /(?=.*\d)/.test(val) || 'Password must contain at least one number'
                ]"
              >
                <template v-slot:append>
                  <q-icon
                    :name="showNewPassword ? 'visibility' : 'visibility_off'"
                    class="cursor-pointer"
                    @click="showNewPassword = !showNewPassword"
                  />
                </template>
              </q-input>
              
              <q-input
                v-model="passwordForm.confirmPassword"
                label="Confirm New Password *"
                :type="showNewPassword ? 'text' : 'password'"
                outlined
                :rules="[
                  val => !!val || 'Password confirmation is required',
                  val => val === passwordForm.newPassword || 'Passwords do not match'
                ]"
              />

              <!-- Password Strength Indicator -->
              <div class="password-strength q-mt-md">
                <div class="text-caption text-grey-7 q-mb-sm">Password Strength:</div>
                <q-linear-progress
                  :value="passwordStrength / 100"
                  :color="getPasswordStrengthColor(passwordStrength)"
                  size="8px"
                  class="q-mb-xs"
                />
                <div class="text-caption" :class="`text-${getPasswordStrengthColor(passwordStrength)}`">
                  {{ getPasswordStrengthText(passwordStrength) }}
                </div>
              </div>

              <div class="row justify-end q-gutter-sm q-pt-md">
                <q-btn
                  type="submit"
                  label="Change Password"
                  color="orange"
                  :loading="passwordLoading"
                  :disable="passwordStrength < 60"
                />
              </div>
            </q-form>
          </q-card-section>
        </q-card>

        <!-- Account Settings -->
        <q-card class="q-mt-md">
          <q-card-section class="q-pa-md">
            <div class="text-h6 q-mb-sm">
              <q-icon name="settings" class="q-mr-sm" />
              Account Settings
            </div>
            
            <div class="q-gutter-sm">
              <q-toggle
                v-model="accountSettings.emailNotifications"
                label="Email Notifications"
                @update:model-value="updateAccountSettings"
              />
              
              <q-toggle
                v-model="accountSettings.marketingEmails"
                label="Marketing Communications"
                @update:model-value="updateAccountSettings"
              />
              
              <q-select
                v-model="accountSettings.timezone"
                :options="timezoneOptions"
                label="Timezone"
                outlined
                emit-value
                map-options
                @update:model-value="updateAccountSettings"
              />
              
              <q-select
                v-model="accountSettings.language"
                :options="languageOptions"
                label="Language"
                outlined
                emit-value
                map-options
                @update:model-value="updateAccountSettings"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Account Danger Zone -->
    <q-card class="q-mt-md danger-zone">
      <q-card-section class="q-pa-md">
        <div class="text-h6 q-mb-sm text-negative">
          <q-icon name="warning" class="q-mr-sm" />
          Danger Zone
        </div>
        
        <div class="text-body2 text-grey-7 q-mb-sm">
          Once you delete your account, there is no going back. Please be certain.
        </div>
        
        <q-btn
          label="Delete Account"
          color="negative"
          outline
          @click="showDeleteDialog = true"
        />
      </q-card-section>
    </q-card>

    <!-- Delete Account Confirmation Dialog -->
    <q-dialog v-model="showDeleteDialog" persistent>
      <q-card>
        <q-card-section>
          <div class="text-h6 text-negative">Delete Account</div>
        </q-card-section>

        <q-card-section>
          <p>Are you sure you want to delete your account? This action cannot be undone.</p>
          <p class="text-weight-bold">All your data will be permanently deleted.</p>
          
          <q-input
            v-model="deleteConfirmation"
            label="Type 'DELETE' to confirm"
            outlined
            class="q-mt-md"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" @click="showDeleteDialog = false" />
          <q-btn 
            flat 
            label="Delete Account" 
            color="negative"
            :disable="deleteConfirmation !== 'DELETE'"
            @click="deleteAccount"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Notify } from 'quasar'
import { userApi } from '../services/api'

const router = useRouter()

// User data
const user = ref<any>(null)
const profileLoading = ref(false)
const passwordLoading = ref(false)
const showNewPassword = ref(false)
const showDeleteDialog = ref(false)
const deleteConfirmation = ref('')

// Forms
const profileForm = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  jobTitle: '',
  department: ''
})

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const accountSettings = ref({
  emailNotifications: true,
  marketingEmails: false,
  timezone: 'UTC',
  language: 'en'
})

// Options
const timezoneOptions = [
  { label: 'UTC', value: 'UTC' },
  { label: 'Eastern Time (EST)', value: 'America/New_York' },
  { label: 'Central Time (CST)', value: 'America/Chicago' },
  { label: 'Mountain Time (MST)', value: 'America/Denver' },
  { label: 'Pacific Time (PST)', value: 'America/Los_Angeles' },
  { label: 'Central European Time', value: 'Europe/Berlin' },
  { label: 'British Time', value: 'Europe/London' }
]

const languageOptions = [
  { label: 'English', value: 'en' },
  { label: 'Spanish', value: 'es' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Portuguese', value: 'pt' }
]

// Password strength calculation
const passwordStrength = computed(() => {
  const password = passwordForm.value.newPassword
  if (!password) return 0
  
  let strength = 0
  
  // Length
  if (password.length >= 8) strength += 20
  if (password.length >= 12) strength += 10
  
  // Character types
  if (/[a-z]/.test(password)) strength += 20
  if (/[A-Z]/.test(password)) strength += 20
  if (/\d/.test(password)) strength += 20
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 10
  
  return Math.min(strength, 100)
})

function getPasswordStrengthColor(strength: number) {
  if (strength < 30) return 'negative'
  if (strength < 60) return 'warning'
  if (strength < 80) return 'orange'
  return 'positive'
}

function getPasswordStrengthText(strength: number) {
  if (strength < 30) return 'Very Weak'
  if (strength < 60) return 'Weak'
  if (strength < 80) return 'Good'
  return 'Strong'
}

function getRoleColor(role: string): string {
  switch (role) {
    case 'app_admin':
      return 'red'
    case 'company_admin':
      return 'orange'
    case 'branch_user':
      return 'blue'
    default:
      return 'grey'
  }
}

function getRoleLabel(role: string): string {
  switch (role) {
    case 'app_admin':
      return 'System Admin'
    case 'company_admin':
      return 'Company Admin'
    case 'branch_user':
      return 'Branch User'
    default:
      return 'User'
  }
}

function loadUserData() {
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      user.value = JSON.parse(userData)
      // Populate form with current user data
      if (user.value) {
        const nameParts = user.value.name?.split(' ') || ['', '']
        profileForm.value = {
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: user.value.email || '',
          phone: user.value.phone || '',
          jobTitle: user.value.jobTitle || '',
          department: user.value.department || ''
        }
      }
    } catch (e) {
      console.error('Error loading user data:', e)
    }
  }
}

async function updateProfile() {
  profileLoading.value = true
  
  try {
    const profileData = {
      first_name: profileForm.value.firstName,
      last_name: profileForm.value.lastName,
      email: profileForm.value.email,
      phone: profileForm.value.phone,
      job_title: profileForm.value.jobTitle,
      department: profileForm.value.department
    }
    
    const response = await userApi.updateProfile(profileData)
    
    // Update user data in localStorage
    const updatedUser = {
      ...user.value,
      name: `${profileForm.value.firstName} ${profileForm.value.lastName}`.trim(),
      email: profileForm.value.email,
      phone: profileForm.value.phone,
      jobTitle: profileForm.value.jobTitle,
      department: profileForm.value.department
    }
    
    user.value = updatedUser
    localStorage.setItem('user_data', JSON.stringify(updatedUser))
    
    Notify.create({
      type: 'positive',
      message: 'Profile updated successfully!',
      position: 'top'
    })
    
  } catch (error) {
    console.error('Profile update error:', error)
    Notify.create({
      type: 'negative',
      message: 'Failed to update profile. Please try again.',
      position: 'top'
    })
  } finally {
    profileLoading.value = false
  }
}

async function changePassword() {
  passwordLoading.value = true
  
  try {
    const passwordData = {
      current_password: passwordForm.value.currentPassword,
      new_password: passwordForm.value.newPassword
    }
    
    await userApi.changePassword(passwordData)
    
    Notify.create({
      type: 'positive',
      message: 'Password changed successfully!',
      position: 'top'
    })
    
    // Clear form
    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
    
  } catch (error: any) {
    console.error('Password change error:', error)
    const message = error.response?.data?.message || 'Failed to change password. Please check your current password.'
    Notify.create({
      type: 'negative',
      message,
      position: 'top'
    })
  } finally {
    passwordLoading.value = false
  }
}

async function updateAccountSettings() {
  try {
    await userApi.updateSettings(accountSettings.value)
    
    localStorage.setItem('user_account_settings', JSON.stringify(accountSettings.value))
    
    Notify.create({
      type: 'positive',
      message: 'Settings updated successfully!',
      position: 'top'
    })
  } catch (error: any) {
    console.error('Settings update error:', error)
    Notify.create({
      type: 'negative',
      message: 'Failed to update settings. Please try again.',
      position: 'top'
    })
  }
}

async function deleteAccount() {
  try {
    await userApi.deleteAccount()
    
    // Clear all user data
    localStorage.removeItem('user_data')
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_account_settings')
    localStorage.removeItem('user_table_preferences')
    
    Notify.create({
      type: 'positive',
      message: 'Account deleted successfully. Goodbye!',
      position: 'top'
    })
    
    // Redirect to login
    router.push('/login')
    
  } catch (error: any) {
    console.error('Account deletion error:', error)
    const message = error.response?.data?.message || 'Failed to delete account. Please try again.'
    Notify.create({
      type: 'negative',
      message,
      position: 'top'
    })
  }
  
  showDeleteDialog.value = false
  deleteConfirmation.value = ''
}

function loadAccountSettings() {
  const settings = localStorage.getItem('user_account_settings')
  if (settings) {
    try {
      accountSettings.value = { ...accountSettings.value, ...JSON.parse(settings) }
    } catch (e) {
      console.error('Error loading account settings:', e)
    }
  }
}

onMounted(() => {
  loadUserData()
  loadAccountSettings()
})
</script>

<style scoped>
.compact-layout {
  padding: 16px !important;
}

.compact-layout .q-card {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-radius: 6px;
}

.compact-layout .q-card-section {
  padding: 12px !important;
}

.compact-layout .q-input, 
.compact-layout .q-select {
  margin-bottom: 4px !important;
}

.compact-layout .q-field__control {
  min-height: 36px;
}

.compact-layout .q-field__marginal {
  height: 36px;
}

.compact-layout .q-btn {
  padding: 6px 12px;
  min-height: 32px;
}

.compact-layout .text-h5 {
  font-size: 1.25rem;
  font-weight: 500;
}

.compact-layout .text-h6 {
  font-size: 1.1rem;
  font-weight: 500;
}

.profile-card, .security-card {
  height: fit-content;
}

.danger-zone {
  border: 1px solid #f44336;
  border-radius: 6px;
}

.danger-zone .q-card-section {
  background-color: rgba(244, 67, 54, 0.05);
}

.password-strength {
  padding: 6px;
  background-color: rgba(0, 0, 0, 0.02);
  border-radius: 4px;
  margin-top: 8px !important;
}
</style>