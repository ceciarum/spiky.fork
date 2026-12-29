<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useLanguage } from '../i18n/index.js'

const route = useRoute()
const version = __SITE_VERSION__
const { language, t, selectLanguage } = useLanguage()
const visiblePages = computed(() => Object.keys(t.value.nav).filter(name => name !== route.name))
</script>

<template>
  <header class="top-bar">
    <RouterLink class="top-bar__brand" to="/" :aria-label="t.nav.home">
      <img class="cecia" src="../assets/ceciarum-logo.svg" alt="CECIA-RUM">
    </RouterLink>
    <div class="title-subtitle-container">
      <p class="title">
        CECIA-RUM
        <small v-if="version" class="top-bar__version" :title="t.version">
          <span class="top-bar__nav">{{ t.version }}  {{ version }}</span>
        </small>
      </p>
      <p class="subtitle">{{ t.chapter }}<br>{{ t.college }}<br>{{ t.university }}</p>
    </div>

    <nav class="top-bar__nav" :aria-label="t.mainNav">
      <RouterLink v-for="name in visiblePages" :key="name" :to="{ name }">
        {{ t.nav[name] }}
      </RouterLink>
    </nav>
    <div class="language" role="group" :aria-label="t.language">
      <button v-for="(label, code) in { es: 'Español', en: 'English' }" :key="code"
        type="button" :lang="code" :aria-label="label" :title="label"
        :aria-pressed="language === code" @click="selectLanguage(code)">
        {{ code.toUpperCase() }}
      </button>
    </div>

    <div class="header-low-poly" aria-hidden="true">
      <img src="../assets/header-low-poly.svg" alt="">
    </div>
  </header>
</template>

<style scoped>
.top-bar { gap: clamp(14px, 2vw, 32px); }
.cecia { display: block; }
.title { display: flex; align-items: center; gap: 10px; line-height: 1.1; white-space: nowrap; }
.top-bar__version {
  padding: 4px 9px;
  border: 1px solid #009747;
  border-radius: 20px;
  background: #003314;
  color: #ffffff;
  font: 500 12px/1.25 'Google Sans Code', monospace;
  letter-spacing: normal;
}
.top-bar__version span { font-family: JetBrains Mono, monospace; }
.top-bar__nav { gap: clamp(10px, 1.5vw, 24px); }
.top-bar__nav a { white-space: nowrap; }
.language {
  display: inline-flex;
  align-items: center;
  position: relative;
  z-index: 1;
  padding: 3px;
  border: 1px solid #adcbb9;
  border-radius: 24px;
  background: #f0f7f3;
}
.language button {
  width: 42px;
  height: 36px;
  border: 0;
  border-radius: 20px;
  cursor: pointer;
  font: 700 13px/1 Inter, sans-serif;
  color: #255c41;
  background: transparent;
}
.language button:hover { background: #d9ebdf; }
.language button[aria-pressed=true] { background: #206444; color: #fff; }
.language button:focus-visible { outline: 3px solid #43b981; outline-offset: 2px; }

@media (max-width: 1160px) {
  .top-bar {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 6px 10px;
    padding: 8px 16px;
    border-bottom-width: 4px;
  }
  .cecia { width: 52px; }
  .title { font-size: clamp(16px, 5vw, 22px); line-height: 1.2; margin: 0; }
  .subtitle, .header-low-poly { display: none; }
  .language { grid-column: 3; grid-row: 1; }
  .top-bar__nav {
    grid-column: 1 / -1;
    display: flex;
    gap: 6px;
    margin: 0;
  }
  .top-bar__nav a {
    flex: 1 0 auto;
    padding: 14px 4px;
    font-size: clamp(12px, 3.7vw, 15px);
    line-height: 1.2;
  }
}
@media (max-width: 760px) {
  .title { gap: 6px; }
  .top-bar__version { padding: 3px 6px; font-size: 11px; }
  .top-bar__version span { display: none; }
}
@media (max-width: 390px) {
  .top-bar { padding-inline: 8px; gap: 6px; }
  .cecia { width: 42px; }
  .title { font-size: 16px; }
  .language button { width: 36px; }
}
@media (min-width: 680px) and (max-width: 1160px) {
  .top-bar { grid-template-columns: auto auto 1fr auto; gap: 14px; }
  .top-bar__nav { grid-column: 3; }
  .language { grid-column: 4; }
}
</style>
