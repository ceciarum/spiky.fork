import { computed, inject, provide, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { es, en } from './messages.js'

const languageKey = Symbol('language')
const storageKey = 'cecia-language'

export function provideLanguage() {
  const route = useRoute()
  const preference = ref('es')
  try {
    if (localStorage.getItem(storageKey) === 'en') preference.value = 'en'
  } catch { /* Storage may be disabled. */ }

  // Shared cards in the editor must always keep their original language.
  const language = computed(() => route.name === 'admin' ? 'es' : preference.value)
  const t = computed(() => language.value === 'en' ? en : es)
  function selectLanguage(code) {
    preference.value = code
    try {
      localStorage.setItem(storageKey, code)
    } catch { /* The selection still works for the current session. */ }
  }
  provide(languageKey, { language, t, selectLanguage })
  watchEffect(() => {
    document.documentElement.lang = language.value
    const page = t.value.nav[route.name]
    document.title = page ? page + ' | CECIA-RUM' : 'spiky.fork'
  })
}

export function useLanguage() {
  return inject(languageKey)
}
