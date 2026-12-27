<script setup>
import { RouterView } from 'vue-router'
import { provideLanguage } from './i18n/index.js'

provideLanguage()
</script>

<template>
  <main>
    <RouterView />
  </main>
</template>
