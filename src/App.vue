<template>
  <div id="q-app">
    <div v-if="!$route.path" class="text-center q-pa-xl">
      <h1>Prospects Management App</h1>
      <p>Loading...</p>
    </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

onMounted(() => {
  // Force light mode to fix visibility issues
  $q.dark.set(false)
})

console.log('App.vue loaded')
</script>