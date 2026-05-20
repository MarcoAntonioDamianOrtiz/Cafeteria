<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import TheSidebar from './TheSidebar.vue'
import TheHeader from './TheHeader.vue'

const ui = useUiStore()
</script>

<template>
  <div
    class="flex h-screen overflow-hidden transition-colors duration-200"
    :class="ui.isDark ? 'dark' : ''"
    :style="ui.isDark ? 'background-color: #0f172a;' : 'background-color: #eff6ff;'"
  >
    <TheSidebar />
    <div
      class="flex flex-col flex-1 overflow-hidden transition-all duration-300"
      :class="ui.sidebarOpen ? 'ml-64' : 'ml-16'"
    >
      <TheHeader />
      <main
        class="flex-1 overflow-y-auto p-6"
        :style="ui.isDark ? 'background-color: #0f172a;' : ''"
      >
        <RouterView />
      </main>
    </div>
  </div>
</template>