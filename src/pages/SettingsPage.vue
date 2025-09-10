<template>
  <q-page class="main-content">
    <div class="text-h5 text-weight-bold q-mb-md">Settings</div>

    <div class="row">
      <!-- Settings Navigation -->
      <div class="col-12 col-md-2">
        <q-list bordered class="rounded-borders">
          <q-item-label header>Manage Data</q-item-label>
          
          <q-item
            :to="'/settings/clients'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="people" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Clients</q-item-label>
              <q-item-label caption>Manage client information</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            :to="'/settings/suppliers'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="business" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Suppliers</q-item-label>
              <q-item-label caption>Manage supplier database</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            :to="'/settings/transporters'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="local_shipping" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Transporters</q-item-label>
              <q-item-label caption>Manage logistics partners</q-item-label>
            </q-item-section>
          </q-item>

          <q-separator />

          <q-item-label header>Call Management</q-item-label>
          
          <q-item
            :to="'/settings/interest-levels'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="trending_up" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Interest Levels</q-item-label>
              <q-item-label caption>Manage client interest levels</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            :to="'/settings/client-moods'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="mood" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Client Moods</q-item-label>
              <q-item-label caption>Manage client mood options</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            :to="'/settings/client-satisfaction-levels'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="sentiment_satisfied" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Client Satisfaction Levels</q-item-label>
              <q-item-label caption>Manage client satisfaction level options</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            :to="'/settings/potential-values'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="attach_money" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Potential Values</q-item-label>
              <q-item-label caption>Manage potential value ranges for calls</q-item-label>
            </q-item-section>
          </q-item>

          <q-separator />

          <!-- Admin Only Sections -->
          <template v-if="isAppAdmin">
            <q-item-label header>System Administration</q-item-label>
            
            <q-item
              :to="'/settings/companies'"
              clickable
              v-ripple
              active-class="text-primary bg-blue-1"
            >
              <q-item-section avatar>
                <q-icon name="domain" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Companies</q-item-label>
                <q-item-label caption>Manage company accounts</q-item-label>
              </q-item-section>
            </q-item>

            <q-item
              :to="'/settings/users'"
              clickable
              v-ripple
              active-class="text-primary bg-blue-1"
            >
              <q-item-section avatar>
                <q-icon name="manage_accounts" />
              </q-item-section>
              <q-item-section>
                <q-item-label>User Management</q-item-label>
                <q-item-label caption>Create and manage users</q-item-label>
              </q-item-section>
            </q-item>

            <q-separator />
          </template>

          <!-- Company Admin Only Sections -->
          <template v-if="isCompanyAdmin">
            <q-item-label header>Company Management</q-item-label>
            
            <q-item
              :to="'/settings/company-branches'"
              clickable
              v-ripple
              active-class="text-primary bg-blue-1"
            >
              <q-item-section avatar>
                <q-icon name="account_tree" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Manage Branches</q-item-label>
                <q-item-label caption>Create and manage company branches</q-item-label>
              </q-item-section>
            </q-item>

            <q-item
              :to="'/settings/company-users'"
              clickable
              v-ripple
              active-class="text-primary bg-blue-1"
            >
              <q-item-section avatar>
                <q-icon name="group" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Manage Users</q-item-label>
                <q-item-label caption>Create and manage branch users</q-item-label>
              </q-item-section>
            </q-item>

            <q-separator />
          </template>

          <q-item-label header>Application</q-item-label>

          <q-item
            :to="'/settings/general'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="settings" />
            </q-item-section>
            <q-item-section>
              <q-item-label>General Settings</q-item-label>
              <q-item-label caption>App preferences</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            :to="'/settings/profile'"
            clickable
            v-ripple
            active-class="text-primary bg-blue-1"
          >
            <q-item-section avatar>
              <q-icon name="account_circle" />
            </q-item-section>
            <q-item-section>
              <q-item-label>User Profile</q-item-label>
              <q-item-label caption>Edit your profile</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </div>

      <!-- Settings Content -->
      <div class="col-12 col-md-10 q-pl-md">
        <router-view v-if="$route.path !== '/settings'" />
        
        <div v-else class="text-center q-pa-xl">
          <q-icon name="settings" size="4rem" color="grey-5" />
          <div class="text-h6 q-mt-md text-grey-6">Select a settings category</div>
          <div class="text-body2 text-grey-5 q-mt-sm">
            Choose from the menu on the left to manage your data
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const user = ref<any>(null)
const isAppAdmin = ref(false)
const isCompanyAdmin = ref(false)

onMounted(() => {
  const userData = localStorage.getItem('user_data')
  if (userData) {
    try {
      user.value = JSON.parse(userData)
      isAppAdmin.value = user.value?.role === 'app_admin'
      isCompanyAdmin.value = user.value?.role === 'company_admin'
    } catch (e) {
      user.value = null
      isAppAdmin.value = false
      isCompanyAdmin.value = false
    }
  }
})
</script>