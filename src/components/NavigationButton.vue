<template>
  <q-item
    :to="to"
    clickable
    v-ripple
    class="sidebar-button"
    active-class="text-primary"
    @click="$emit('click')"
  >
    <q-item-section avatar>
      <q-icon :name="icon" />
    </q-item-section>
    
    <q-item-section>
      <q-item-label>{{ label }}</q-item-label>
    </q-item-section>
  </q-item>
</template>

<script setup lang="ts">
interface Props {
  icon: string
  label: string
  to: string
}

defineProps<Props>()
defineEmits<{
  click: []
}>()
</script>