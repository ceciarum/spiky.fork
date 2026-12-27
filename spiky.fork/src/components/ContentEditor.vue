<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import BoardMemberCard from './boardMemberCard.vue'
import NewsBoard from './newsBoard.vue'
import { byOrder, useFirestore } from '../utils/content.js'
import { groupBoardMembers, resolveMemberPhoto } from '../utils/boardMembers.js'
import { loadSection, saveItem, importAvailable, importCsv } from '../services/editor.js'

const labels = { boardMembers: 'Directiva', announcements: 'Anuncios' }
const kind = ref('boardMembers')
const members = computed(() => kind.value === 'boardMembers')
const section = ref({ published: [], drafts: [] })
const entries = computed(() => {
  const all = [...section.value.published, ...section.value.drafts]
  return [...new Map(all.map(entry => [entry.id, entry])).values()].sort(byOrder)
})
const form = ref(null)
const original = ref('')
const dirty = computed(() => form.value && JSON.stringify(form.value) !== original.value)
const live = computed(() => section.value.published.find(item => item.id === form.value?.id))
const hasDraft = id => section.value.drafts.some(item => item.id === id)
const busy = ref(false)
const canImport = ref(false)
const error = ref('')
const notice = ref('')
const showLive = ref(false)
const preview = computed(() => showLive.value && live.value ? live.value : form.value)
const card = computed(() => {
  if (!members.value || !preview.value) return
  const row = preview.value
  const photo = resolveMemberPhoto(row.photo, new URL(import.meta.env.BASE_URL, location.origin))
  const rows = section.value.published.filter(entry => entry.id !== row.id)
  rows.push({ ...row, photo })
  for (const group of groupBoardMembers(rows.sort(byOrder), true)) {
    for (const layout of ['featured', 'compact', 'pending']) {
      const entry = group[layout].find(item => item.id === row.id)
      if (entry) return { entry, layout }
    }
  }
})

function canLeave() {
  return !busy.value && (!dirty.value || window.confirm('¿Descartar los cambios sin guardar?'))
}
defineExpose({ canLeave })
onBeforeRouteLeave(canLeave)
function warn(event) {
  if (dirty.value || busy.value) event.preventDefault()
}

function select(entry) {
  const sortOrder = Math.min(99999, (entries.value.at(-1)?.sortOrder || 0) + 1)
  const blank = members.value
    ? { position: '', name: '', degree: '', photo: '' }
    : { title: '', excerpt: '', category: 'Eventos', date: '', location: '', instagramUrl: '', featured: false }
  form.value = entry ? { ...entry } : { id: '', ...blank, sortOrder }
  original.value = JSON.stringify(form.value)
  showLive.value = false
  error.value = notice.value = ''
}
function choose(entry) {
  if (canLeave()) select(entry)
}

async function refresh(next = kind.value, id = '') {
  busy.value = true
  error.value = notice.value = ''
  try {
    const [data, available] = await Promise.all([loadSection(next), importAvailable()])
    kind.value = next
    section.value = data
    canImport.value = available
    select(entries.value.find(row => row.id === id) || entries.value[0])
    return true
  } catch {
    error.value = 'No pudimos cargar el contenido. Verifica la conexión y el acceso a Firestore.'
    return false
  } finally {
    busy.value = false
  }
}
onMounted(() => {
  window.addEventListener('beforeunload', warn)
  refresh()
})
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))

async function seed() {
  if (!canLeave() || !window.confirm('¿Importar ambos CSV a las colecciones públicas de Firestore?')) return
  busy.value = true
  try {
    await importCsv()
    if (await refresh()) notice.value = 'Se importaron la directiva y los anuncios.'
  } catch (e) {
    error.value = e.message === 'not-empty' ? 'La importación requiere colecciones vacías.' :
      'No se importaron los CSV. Verifica los archivos y los permisos.'
  } finally {
    busy.value = false
  }
}

const messages = {
  draft: 'Borrador privado guardado.',
  publish: 'Publicación guardada en Firestore.',
  discard: 'Borrador eliminado.',
  withdraw: 'Publicación retirada. Se conserva el borrador privado.',
}

async function save(action) {
  if (busy.value) return
  if (action === 'discard' && !window.confirm('¿Eliminar el borrador y los cambios sin guardar?')) return
  if (action === 'withdraw' && !window.confirm(hasDraft(form.value.id)
    ? '¿Retirar la publicación? Solo se conservará el borrador existente.'
    : '¿Retirar la publicación y guardarla como borrador?')) return
  if (action === 'publish' && !window.confirm('¿Publicar esta versión en Firestore?')) return
  busy.value = true
  error.value = notice.value = ''
  try {
    const id = await saveItem(kind.value, form.value, section.value, action)
    if (await refresh(kind.value, id)) notice.value = messages[action]
    else {
      form.value = null
      error.value = messages[action] + ' Recarga para ver los cambios.'
    }
  } catch (e) {
    error.value = e.message === 'conflict'
      ? 'Otra persona cambió esta ficha. Copia tus cambios y vuelve a cargar antes de guardar.'
      : 'No pudimos guardar. Revisa los campos, los enlaces y tu acceso a Firestore.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="workspace" :aria-busy="busy">
    <div class="title-row">
      <h1>Panel de contenido</h1>
      <button v-if="canImport && !entries.length" :disabled="busy" @click="seed">Importar CSV iniciales</button>
    </div>
    <p v-if="!useFirestore" class="warning">El sitio público aún usa los CSV. Las publicaciones se guardan en Firestore hasta activar la nueva fuente.</p>
    <nav aria-label="Tipo de contenido">
      <button v-for="(label, key) in labels" :key="key" :aria-pressed="key === kind" :disabled="busy"
        @click="key !== kind && canLeave() && refresh(key)">{{ label }}</button>
    </nav>
    <p v-if="!form && error" role="alert">{{ error }} <button @click="refresh()">Reintentar</button></p>
    <p v-if="!form && busy" role="status">Cargando contenido…</p>
    <div v-if="form" class="panels">
      <aside>
        <div class="row">
          <h2>{{ labels[kind] }} <small>{{ entries.length }}</small></h2>
          <button :disabled="busy" @click="choose()">+ Crear</button>
        </div>
        <div class="items">
          <button v-for="entry in entries" :key="entry.id" :disabled="busy"
            :aria-current="entry.id === form.id" @click="choose(entry)">
            <small>{{ members ? entry.position : entry.category }}</small>
            {{ members ? entry.name || 'Por confirmar' : entry.title }}
            <span v-if="hasDraft(entry.id)">Borrador</span>
          </button>
          <p v-if="!entries.length">Aún no hay fichas.</p>
        </div>
      </aside>
      <form @submit.prevent="save($event.submitter?.value || 'draft')" @input="showLive = false; notice = ''">
        <fieldset :disabled="busy">
          <div class="row">
            <h2>{{ form.id ? 'Editar' : 'Crear' }} {{ members ? 'miembro' : 'anuncio' }}</h2>
            <small>{{ dirty ? 'Sin guardar' : hasDraft(form.id) ? 'Borrador' : live ? 'Publicado' : 'Nuevo' }}</small>
          </div>
          <template v-if="members">
            <label>Posición<input v-model.trim="form.position" required maxlength="120" placeholder="Presidenta" /></label>
            <label>Nombre<input v-model.trim="form.name" maxlength="120" placeholder="Por confirmar" /></label>
            <label>Bachillerato<input v-model.trim="form.degree" maxlength="180" /></label>
            <label>Ruta de la foto<input v-model.trim="form.photo" maxlength="1024" placeholder="images/directiva/ana.jpg" /></label>
            <small>Usa la ruta actual o un enlace HTTPS. Deja el nombre vacío si el puesto está vacante.</small>
          </template>
          <template v-else>
            <label>Título<input v-model.trim="form.title" required maxlength="160" /></label>
            <label>Categoría<input v-model.trim="form.category" required maxlength="60" /></label>
            <label>Fecha<input v-model="form.date" type="date" required max="9999-12-31" /></label>
            <label>Descripción<textarea v-model.trim="form.excerpt" maxlength="3000" rows="4"></textarea></label>
            <label>Lugar y hora<input v-model.trim="form.location" maxlength="200" placeholder="S-113 · 5:30 p. m." /></label>
            <label>Enlace de Instagram<input v-model.trim="form.instagramUrl" maxlength="512" type="url" placeholder="https://www.instagram.com/p/…" /></label>
            <label class="pin"><input type="checkbox" v-model="form.featured" /> Fijar en el inicio</label>
          </template>
          <label>Orden de aparición<input v-model.number="form.sortOrder" required type="number" min="1" max="99999" /></label>
          <div class="controls">
            <button type="submit" value="draft">Guardar borrador</button>
            <button type="submit" value="publish" class="primary">Publicar</button>
          </div>
          <p v-if="error" role="alert">{{ error }} <button type="button" @click="canLeave() && refresh(kind, form.id)">Recargar</button></p>
          <p v-else role="status">{{ busy ? 'Procesando…' : notice }}</p>
          <div class="controls secondary">
            <button v-if="live && !dirty" type="button" @click="save('withdraw')">Retirar publicación</button>
            <button v-if="hasDraft(form.id)" type="button" @click="save('discard')">Eliminar borrador</button>
          </div>
        </fieldset>
      </form>
      <section class="preview">
        <div class="row">
          <h2>{{ showLive ? 'Publicado' : 'Vista previa' }}</h2>
          <button v-if="live && (dirty || hasDraft(form.id))" :aria-pressed="showLive"
            @click="showLive = !showLive">{{ showLive ? 'Ver cambios' : 'Ver original' }}</button>
        </div>
        <template v-if="members">
          <div v-if="card.layout === 'pending'" class="vacant">
            <strong>{{ card.entry.position || 'Posición' }}</strong><p>Por confirmar</p>
          </div>
          <BoardMemberCard v-else :member="card.entry" :compact="card.layout === 'compact'" show-initials />
        </template>
        <NewsBoard v-else :key="form.id" preview :preview-item="preview" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.workspace { max-width: 1360px; padding: 36px 4% 80px; margin: auto; }
.title-row, .row, nav, .controls, .pin { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.title-row, .row { justify-content: space-between; }
h1 { margin: 0; font-size: clamp(28px, 3.4vw, 42px); line-height: 1.15; letter-spacing: -1px; }
h2 { font-size: 19px; margin: 0; }
small { color: #546f60; font-size: 12px; font-weight: 500; }
.warning, [role=alert] { margin: 16px 0; padding: 12px 16px; background: #fff3d7; color: #704b12; border-radius: 10px; }
[role=alert] { background: #fff0eb; color: #8b362a; }
[role=status] { color: #18563d; margin-top: 10px; }
nav { padding: 24px 0; }
nav button[aria-pressed=true] { background: #123e2f; color: white; border-color: #123e2f; }
.panels { display: grid; grid-template-columns: 1fr 1.45fr 1.3fr; align-items: start; gap: 20px; }
aside, form, .preview { min-width: 0; }
aside, form, .vacant { background: white; border: 1px solid #dbe7df; border-radius: 16px; padding: 22px; }
aside { padding: 16px; }
.row { margin-bottom: 18px; min-height: 43px; }
.items { display: grid; gap: 4px; max-height: 65svh; overflow: auto; padding: 4px; }
.items button {
  display: grid;
  gap: 3px;
  text-align: left;
  border-color: transparent;
  color: #233f33;
  padding: 12px;
  overflow-wrap: anywhere;
}
.items button[aria-current=true] { background: #e6f5ec; border-color: #85b99d; }
.items span { color: #85500f; font-size: 12px; }
fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
label { display: block; font-size: 13px; font-weight: 600; margin: 14px 0 4px; }
input, textarea { width: 100%; box-sizing: border-box; padding: 10px 12px; margin-top: 5px; border: 1px solid #bfd2c7; border-radius: 8px; background: #fbfdfc; line-height: 1.4; font-family: inherit; font-size: 16px; color: #18382b; }
textarea { resize: vertical; }
.pin { display: flex; }
.pin input { width: 18px; height: 18px; margin: 0; accent-color: #206444; }
.controls { margin-top: 20px; }
.controls:not(.secondary) button { flex: 1 1 auto; }
.secondary button { border: none; color: #964231; font-size: 12px; padding: 6px; }
.preview { position: sticky; top: 22px; }
.vacant { text-align: center; overflow-wrap: anywhere; }
@media (max-width: 1050px) {
  .panels { grid-template-columns: 1fr 1fr; }
  aside { grid-column: 1 / -1; }
  .items { display: flex; }
  .items button { flex: 0 0 190px; }
}
@media (max-width: 700px) {
  .workspace { padding-top: 24px; }
  .panels { grid-template-columns: minmax(0, 1fr); }
  .preview { position: static; }
  form { padding: 16px; }
}
</style>
