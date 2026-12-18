<script setup>
import { computed, onMounted, onBeforeUnmount, ref, useId, watch } from 'vue'
import BoardMemberCard from './boardMemberCard.vue'
import { groupBoardMembers, parseBoardMembers, resolveMemberPhoto } from '../utils/boardMembers.js'

const props = defineProps({
  directory: Boolean,
  csvUrl: { type: String, default: `${import.meta.env.BASE_URL}data/directive-board.csv` },
})
const titleId = useId()
const representativesId = useId()
const members = ref([])
const groups = computed(() => groupBoardMembers(members.value, props.directory))
const loading = ref(true)
const error = ref(false)
let controller

async function loadMembers() {
  controller?.abort()
  const request = new AbortController()
  controller = request
  loading.value = true
  error.value = false
  try {
    const response = await fetch(props.csvUrl, { signal: request.signal, cache: 'no-cache' })
    if (!response.ok) throw new Error('Could not load the board CSV.')
    const records = parseBoardMembers(await response.text())
    if (request.signal.aborted) return
    const baseUrl = new URL(import.meta.env.BASE_URL, window.location.origin)
    members.value = records.map((member) => ({
      ...member,
      photo: resolveMemberPhoto(member.photo, baseUrl),
    }))
  } catch {
    if (!request.signal.aborted) {
      members.value = []
      error.value = true
    }
  } finally {
    if (!request.signal.aborted) loading.value = false
  }
}

onMounted(loadMembers)
watch(() => props.csvUrl, loadMembers)
onBeforeUnmount(() => controller?.abort())
</script>

<template>
  <section :id="directory ? 'board' : 'directiva'" class="board" :aria-labelledby="titleId" lang="es">
    <div class="board__inner">
      <header class="board__header">
        <h2 :id="titleId">{{ directory ? 'Nuestra directiva' : 'La Directiva' }}</h2>
        <p class="board__intro">Conoce al equipo que representa a nuestro capítulo estudiantil.</p>
      </header>
      <div class="board__content" :aria-busy="loading">
        <p v-if="loading" class="board__status" role="status">Cargando directiva…</p>
        <div v-else-if="error" class="board__status" role="alert">
          <p>No pudimos cargar la directiva. Inténtalo de nuevo.</p>
          <button type="button" @click="loadMembers">Reintentar</button>
        </div>
        <p v-else-if="!groups.length" class="board__status" role="status">
          Próximamente conocerás a nuestra directiva.
        </p>
        <template v-else>
          <section
            v-for="group in groups"
            :key="group.id"
            :class="{ 'board__representatives': group.id === 'representatives' }"
            :aria-labelledby="group.id === 'representatives' ? representativesId : titleId"
          >
            <h2 v-if="group.id === 'representatives'" :id="representativesId">Representantes por departamento</h2>
            <ul v-if="group.featured.length" class="board__grid">
              <li v-for="(member, index) in group.featured" :key="`${member.name}-${index}`">
                <BoardMemberCard :member="member" :show-initials="directory" />
              </li>
            </ul>
            <ul v-if="group.compact.length" class="board__grid board__grid--compact">
              <li v-for="(member, index) in group.compact" :key="`${member.name}-${index}`">
                <BoardMemberCard :member="member" show-initials compact />
              </li>
            </ul>
            <dl v-if="group.pending.length" class="board__pending">
              <div v-for="(member, index) in group.pending" :key="`${member.position}-${index}`">
                <dt :style="{ color: member.color }">{{ member.position }}</dt>
                <dd>Por confirmar</dd>
              </div>
            </dl>
          </section>
        </template>
      </div>
      <div v-if="!directory" class="board__more">
        <RouterLink to="/about#board" class="join-us__link">¡Conoce a tus representantes!</RouterLink>
      </div>
    </div>

  </section>
  
</template>

<style scoped>
.board__more { padding: 50px 0; }
.board__pending {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px 56px;
  margin: 36px 0 0;
  padding-top: 28px;
  border-top: 1px solid #cddfd4;
  font-size: 15px;
  line-height: 1.6;
}
.board__pending dt { font-weight: 700; }
.board__pending dd { margin: 0; color: #526c60; }
.join-us__link{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding: 10px 20px;border-radius:8px;background:#206444;color:#fff;font-size:20px;font-weight:500;text-decoration:none;box-shadow:0 8px 20px rgba(23,75,49,.18)}.join-us__link:hover{background:#164d33}.join-us__link:focus-visible{outline:3px solid rgba(32,100,68,.35);outline-offset:4px}
.board {
  padding: 72px 32px 80px;
  background: #f1f8f4;
  color: #153c29;
  font-family: Inter, Arial, sans-serif;
  letter-spacing: normal;
  scroll-margin-top: 140px;
}
.board__inner { max-width: 1160px; margin: 0 auto; }
.board__header { max-width: 640px; margin: 0 auto 38px; text-align: center; }
.board__eyebrow {
  margin: 0 0 12px;
  color: #397451;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2.5px;
}
.board h2 {
  margin: 0 0 16px;
  color: #153c29;
  font-family: inherit;
  font-size: clamp(30px, 3.4vw, 44px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -1.2px;
}
.board__intro { margin: 0; color: #5c7063; font-size: 15px; line-height: 1.6; }
.board__grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.board__grid li { display: grid; min-width: 0; }
.board__representatives {
  margin-top: clamp(36px, 5vw, 60px);
  padding-top: clamp(30px, 4vw, 48px);
  border-top: 1px solid #cddfd4;
}
.board__representatives h2 {
  font-size: clamp(24px, 2.6vw, 32px);
  letter-spacing: -.7px;
  text-align: center;
  text-wrap: balance;
}
.board__grid--compact {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  margin: 28px auto 0;
}
.board__grid--compact li { flex: 0 1 176px; }
/* Center the seven representatives in rows of four and three. */
.board__representatives .board__grid--compact { max-width: 746px; }
.board__status { margin: 0; padding: 40px 20px; text-align: center; font-size: 15px; }
.board__status p { margin: 0; }
.board__status button {
  margin-top: 16px;
  padding: 12px 20px;
  border: 0;
  border-radius: 8px;
  background: #266e49;
  color: #fff;
  font: inherit;
  cursor: pointer;
}
.board__status button:hover { background: #194c32; }
.board__status button:focus-visible { outline: 3px solid #397451; outline-offset: 4px; }
@media (max-width: 1000px) {
  .board__grid:not(.board__grid--compact) {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 18px;
  }
  .board__grid:not(.board__grid--compact) li { flex: 0 1 min(240px, (100% - 36px) / 3); }
}
@media (max-width: 700px) {
  .board__grid:not(.board__grid--compact) li { flex-basis: min(250px, (100% - 18px) / 2); }
}
@media (max-width: 540px) {
  .board { padding: 48px 22px 56px; }
  .board__grid { max-width: 340px; margin: 0 auto; }
  .board__grid:not(.board__grid--compact) li { flex-basis: 100%; }
  .board__more { padding: 32px 0 0; }
  .board__more .join-us__link { font-size: 17px; box-sizing: border-box; text-wrap: balance; }
  .board__grid--compact { max-width: 356px; margin-top: 24px; gap: 9px; }
  .board__grid--compact li { flex-basis: 356px; }
  .board__header { margin-bottom: 28px; }
}
    .welcome-btn {
      letter-spacing: 1px;
      font-size: 35px;
      font-weight: 200;
      padding: 10px 30px;
      border-radius: 10px;
      border-width: 5px;
      background-color: #266E49;
      border-color: #37ff8a;
      border-style: groove;
      font-family: Instrument Sans, sans-serif;
      color: white;
    }
</style>
