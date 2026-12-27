<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { adminAuth } from '../services/adminAuth.js'
import { isAdmin } from '../services/editor.js'
import { emulated } from '../utils/content.js'
import ContentEditor from '../components/ContentEditor.vue'
import logo from '../assets/ceciarum-logo.png'

const user = shallowRef(null)
const editor = ref()
const state = ref('checking')
const problem = ref('')
let auth, unsubscribe, disposed = false

async function check(account) {
  user.value = account
  problem.value = ''
  if (!account) {
    state.value = 'login'
    return
  }
  state.value = 'checking'
  try {
    const allowed = await isAdmin(account.uid)
    if (user.value === account) state.value = allowed ? 'ready' : 'denied'
  } catch {
    if (user.value === account) state.value = 'unavailable'
  }
}

onMounted(async () => {
  try {
    auth = await adminAuth()
    if (disposed) return
    unsubscribe = onAuthStateChanged(auth, check)
  } catch {
    state.value = 'config'
  }
})
onBeforeUnmount(() => {
  disposed = true
  unsubscribe?.()
})

async function login() {
  state.value = 'checking'
  problem.value = ''
  try {
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    await signInWithPopup(auth, provider)
  } catch (error) {
    state.value = 'login'
    if (error.code !== 'auth/popup-closed-by-user') {
      problem.value = 'No pudimos iniciar sesión. Verifica el acceso con Google y las ventanas emergentes. ' + (error.code || '')
    }
  }
}

async function logout() {
  if (editor.value && !editor.value.canLeave()) return
  await signOut(auth)
}
</script>

<template>
  <div class="admin" lang="es">
    <header>
      <RouterLink to="/" class="brand">
        <img :src="logo" alt="" width="44" height="44" />
        CECIA-RUM
      </RouterLink>
      <span v-if="emulated" class="badge">Prueba local</span>
      <div class="actions">
        <small v-if="user">{{ user.email }}</small>
        <RouterLink v-else to="/">Volver al sitio ↗</RouterLink>
        <button v-if="user" @click="logout">Cerrar sesión</button>
      </div>
    </header>
    <ContentEditor v-if="state === 'ready'" ref="editor" :key="user.uid" />
    <div v-else class="gate">
      <section>
        <h1 style="align-items: center;">CEP</h1>
        <p v-if="state === 'checking'" role="status">Verificando acceso…</p>
        <template v-else-if="state === 'login'">
          <p>Enter your credentials below</p>
          <button class="primary google-login" @click="login">
            Verify with Google
            <img src="../assets/google-sign-in.png" width="40" height="40" alt="" />
          </button>
          <p v-if="problem" role="alert">{{ problem }}</p>
        </template>
        <p v-else-if="state === 'config'" role="alert">Config not found.</p>
        <template v-else>
          <p v-if="state === 'denied'">Access Denied. Share your UID with an Administrator to get access.</p>
          <p v-else role="alert">No permissions found.</p>
          <code v-if="user">UID · {{ user.uid }}</code>
          <button class="primary" @click="check(user)">Volver a verificar</button>
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>
.admin {
  min-height: 100svh;
  color-scheme: light;
  color: #18382b;
  background: #f2f7f4;
  font: 15px/1.5 Inter, Arial, sans-serif;
  letter-spacing: normal;
  text-align: left;
}
header, .brand, .actions { display: flex; align-items: center; gap: 12px; }
header { padding: 14px 4%; background: #103f30; color: white; flex-wrap: wrap; }
.brand { font-size: 18px; font-weight: 750; letter-spacing: -.4px; }
.brand img { object-fit: contain; background: white; border-radius: 50%; }
.badge { background: #dcf3ba; color: #164131; padding: 3px 9px; border-radius: 20px; font-size: 12px; }
.actions { margin-left: auto; flex-wrap: wrap; }
small, code { overflow-wrap: anywhere; }
.admin :deep(button) {
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  font-size: 14px;
  border: 1px solid #cbded5;
  border-radius: 9px;
  padding: 10px 15px;
  background: white;
  color: #175039;
}
.admin :deep(button:hover) { border-color: #22784e; background: #e8f4ed; }
.admin :deep(button.primary) { background: #1d6847; color: white; border-color: #1d6847; }
.admin :deep(button.primary:hover) { background: #11482f; }
.admin :deep(button:disabled) { opacity: .55; cursor: wait; }
.admin :deep(:focus-visible) { outline: 3px solid #4daf84; outline-offset: 3px; }
header button { padding: 8px 12px; }
.gate {
  display: grid;
  place-items: center;
  min-height: calc(100svh - 100px);
  background: linear-gradient(115deg, #082e22ed, #165c45a1), url('../assets/celis.jpg') center/cover;
  padding: 16px;
}
section {
  width: min(100%, 440px);
  box-sizing: border-box;
  padding: clamp(24px, 5vw, 44px);
  background: white;
  border-radius: 20px;
  box-shadow: 0 24px 60px #07251d40;
}
.eyebrow { font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #287954; font-weight: bold; }
h1 { margin: 22px 0 12px; font-size: 34px; line-height: 1.1; letter-spacing: -1px; }
p { color: #52685c; line-height: 1.65; }
code { display: block; color: #294537; background: #eaf3ef; margin-top: 16px; padding: 10px; }
.gate button.primary { display: flex; align-items: center; gap: 12px; width: 100%; margin-top: 24px; padding: 14px 18px; justify-content: space-between; }
.gate button.google-login { padding: 4px 5px 4px 18px; }
[role=alert] { color: #963e29; margin-top: 16px; }
@media (max-width: 640px) { small { display: none; } }
</style>
