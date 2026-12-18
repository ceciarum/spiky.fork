<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({ preview: Boolean })
const viewMode = ref('list')
const expandedAnnouncement = ref(null)
const announcements = ref([])
const loadError = ref('')
const loading = ref(true)
const visibleAnnouncements = computed(() => {
  if (!props.preview) return announcements.value
  // Keep CSV order within the pinned and unpinned groups.
  return [...announcements.value].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 3)
})

const closeButton = ref(null)
let opener
function openAnnouncement(item, event) {
  opener = event.currentTarget
  expandedAnnouncement.value = item
  nextTick(() => closeButton.value?.focus())
}

function closeExpanded() {
  expandedAnnouncement.value = null
  opener?.focus({ preventScroll: true })
}

const monthNumbers = { ENE: 0, FEB: 1, MAR: 2, ABR: 3, MAY: 4, JUN: 5, JUL: 6, AGO: 7, SEP: 8, OCT: 9, NOV: 10, DIC: 11 }

function announcementDate(value) {
  const [day, month, year] = value.split(' ')
  return new Date(Number(year), monthNumbers[month], Number(day))
}

function dateKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function eventTime(announcement) {
  return announcement.location.split('·')[1]?.trim() || 'Hora por confirmar'
}

const calendarWeeks = computed(() => {
  const today = new Date()
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const day = monday.getDay()
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1))

  return Array.from({ length: 4 }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + weekIndex * 7 + dayIndex)
      return {
        date,
        events: announcements.value.filter((announcement) => dateKey(announcementDate(announcement.date)) === dateKey(date)),
      }
    }),
  )
})

const hasCalendarEvents = computed(() =>
  calendarWeeks.value.some(week => week.some(day => day.events.length))
)

const calendarRange = computed(() => {
  const first = calendarWeeks.value[0][0].date
  const last = calendarWeeks.value[3][6].date
  const format = (date) => date.toLocaleDateString('es-PR', { day: 'numeric', month: 'short' })
  return `${format(first)} – ${format(last)}`
})

function parseCsv(text) {
  const rows = []
  let row = []
  let value = ''
  let quoted = false

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (character === '"' && quoted && text[index + 1] === '"') {
      value += '"'
      index += 1
    } else if (character === '"') {
      quoted = !quoted
    } else if (character === ',' && !quoted) {
      row.push(value)
      value = ''
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1
      row.push(value)
      if (row.some((cell) => cell.trim())) rows.push(row)
      row = []
      value = ''
    } else {
      value += character
    }
  }

  if (value || row.length) {
    row.push(value)
    rows.push(row)
  }

  const [headers, ...records] = rows
  return records.map((record) => Object.fromEntries(headers.map((header, index) => [header.trim(), record[index]?.trim() ?? ''])))
}

onMounted(async () => {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/announcements.csv`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    announcements.value = parseCsv(await response.text()).map((item) => ({
      ...item,
      id: Number(item.id),
      featured: item.featured?.toLowerCase() === 'true',
    }))
  } catch (error) {
    loadError.value = 'No se pudieron cargar los anuncios. Intenta nuevamente más tarde.'
    console.error('Unable to load announcements CSV:', error)
  } finally {
    loading.value = false
  }
})

function instagramEmbedUrl(url) {
  if (!url) return ''

  try {
    const parsed = new URL(url)
    const isInstagram = ['instagram.com', 'www.instagram.com'].includes(parsed.hostname)
    const isPost = /^\/(p|reel)\/[A-Za-z0-9_-]+\/?$/.test(parsed.pathname)
    return parsed.protocol === 'https:' && isInstagram && isPost ? `https://www.instagram.com${parsed.pathname.replace(/\/$/, '')}/embed/captioned/` : ''
  } catch {
    return ''
  }
}
</script>

<template>
  <section class="board" :class="{ 'board--preview': preview }" lang="es" aria-labelledby="board-title">
    <div class="board__heading">
      <h2 id="board-title">{{ preview ? 'Anuncios' : 'Tablón de anuncios' }}</h2>
      <RouterLink v-if="preview" class="all-news" to="/news">
        Ver todos los anuncios
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M4 12h16m-7-7 7 7-7 7" />
        </svg>
      </RouterLink>
      <div v-else class="view-switch" aria-label="Seleccionar vista">
        <button type="button" :class="{ 'is-active': viewMode === 'list' }" :aria-pressed="viewMode === 'list'" @click="viewMode = 'list'">Lista</button>
        <button type="button" :class="{ 'is-active': viewMode === 'calendar' }" :aria-pressed="viewMode === 'calendar'" @click="viewMode = 'calendar'">Calendario</button>
      </div>
    </div>

    <div v-if="viewMode === 'list'" class="announcement-list" aria-live="polite">
      <p v-if="loading" class="board__status">Cargando anuncios…</p>
      <p v-else-if="!visibleAnnouncements.length && !loadError" class="board__status">Aún no hay anuncios.</p>
      <p v-if="loadError" class="load-error" role="alert">{{ loadError }}</p>
      <article
        v-for="announcement in visibleAnnouncements"
        :key="announcement.id"
        class="announcement"
        :class="{ 'announcement--featured': announcement.featured }"
        role="button"
        tabindex="0"
        :aria-label="`Ampliar anuncio: ${announcement.title}`"
        @click="openAnnouncement(announcement, $event)"
        @keydown.enter="openAnnouncement(announcement, $event)"
        @keydown.space.prevent="openAnnouncement(announcement, $event)"
      >
        <div class="announcement__date" :aria-label="`Publicado el ${announcement.date}`">
          <span>{{ announcement.date.split(' ')[0] }}</span><small>{{ announcement.date.split(' ').slice(1).join(' ') }}</small>
        </div>
        <div class="announcement__content">
          <div class="announcement__meta">
            <span class="category">{{ announcement.category }}</span>
            <span v-if="announcement.featured" class="pinned"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 3 7 7-2 2-1.5-1.5-4 4v3L12 19l-3.5-3.5-4 4-1-1 4-4L4 11l1.5-1.5h3l4-4L11 4l3-1Z" /></svg>Fijado</span>
          </div>
          <h3>{{ announcement.title }}</h3>
          <p>{{ announcement.excerpt }}</p>
          <div v-if="announcement.location" class="announcement__location"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 10a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" /></svg>{{ announcement.location }}</div>
        </div>
        <svg v-if="preview" class="preview-arrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </article>
    </div>
    <p v-else-if="loadError" class="load-error" role="alert">{{ loadError }}</p>
    <div v-else class="calendar-wrap">
      <div class="calendar-meta"><strong>Próximas 4 semanas</strong><span>{{ calendarRange }}</span></div>
      <div class="calendar" role="grid" aria-label="Calendario de anuncios para las próximas cuatro semanas">
        <div v-for="label in ['L', 'M', 'X', 'J', 'V', 'S', 'D']" :key="label" class="calendar__weekday" role="columnheader">{{ label }}</div>
        <template v-for="(week, weekIndex) in calendarWeeks" :key="weekIndex">
          <div v-for="day in week" :key="dateKey(day.date)" class="calendar__day" role="gridcell">
            <span class="calendar__number">{{ day.date.getDate() }}</span>
            <button
              v-for="event in day.events"
              :key="event.id"
              type="button"
              class="calendar-event"
              :aria-label="`${event.title}, ${event.date}, ${eventTime(event)}`"
              @click="openAnnouncement(event, $event)"
            >
              <span class="calendar-event__dot" aria-hidden="true"></span>
              <span class="calendar-event__label">{{ event.title }}</span>
              <span class="calendar-tooltip" role="tooltip">
                <strong>{{ event.title }}</strong>
                <span>{{ event.date }} · {{ eventTime(event) }}</span>
              </span>
            </button>
          </div>
        </template>
      </div>
    </div>
    <p v-if="!preview && !loading && !loadError" class="board__footnote">{{ viewMode === 'list' ? `Mostrando ${visibleAnnouncements.length} anuncios oficiales` : hasCalendarEvents ? 'Selecciona un evento para ver el anuncio completo' : 'No hay eventos en estas cuatro semanas.' }}</p>
  </section>

  <Transition name="modal">
    <div v-if="expandedAnnouncement" class="modal-backdrop" @click.self="closeExpanded" @keydown.esc="closeExpanded">
      <section class="expanded-card" role="dialog" aria-modal="true" :aria-labelledby="`expanded-title-${expandedAnnouncement.id}`">
        <div class="expanded-card__header">
          <div class="expanded-card__banner"><span class="category">{{ expandedAnnouncement.category }}</span><span v-if="expandedAnnouncement.featured" class="pinned"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 3 7 7-2 2-1.5-1.5-4 4v3L12 19l-3.5-3.5-4 4-1-1 4-4L4 11l1.5-1.5h3l4-4L11 4l3-1Z" /></svg>Fijado</span></div>
          <button class="expanded-card__close" type="button" aria-label="Cerrar anuncio ampliado" ref="closeButton" @click="closeExpanded"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5Z" /></svg></button>
        </div>
        <p class="expanded-card__date">{{ expandedAnnouncement.date }}</p>
        <h2 :id="`expanded-title-${expandedAnnouncement.id}`">{{ expandedAnnouncement.title }}</h2>
        <p class="expanded-card__copy">{{ expandedAnnouncement.excerpt }}</p>
        <div class="expanded-card__location"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 10a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" /></svg><div><small>LUGAR Y HORA</small><strong>{{ expandedAnnouncement.location }}</strong></div></div>
        <div v-if="instagramEmbedUrl(expandedAnnouncement.instagramUrl)" class="instagram-embed">
          <div class="instagram-embed__heading">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" /></svg>
            <a :href="expandedAnnouncement.instagramUrl" target="_blank" rel="noopener noreferrer">Ver publicación en Instagram</a>
          </div>
          <iframe
            :src="instagramEmbedUrl(expandedAnnouncement.instagramUrl)"
            :title="`Publicación de Instagram relacionada con ${expandedAnnouncement.title}`"
            loading="lazy"
            allowtransparency="true"
            scrolling="no"
          />
        </div>
        <p class="expanded-card__notice">Anuncio oficial de CECIA–RUM · Solo informativo</p>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.board{width:min(1120px,100%);margin:0 auto;box-sizing:border-box;padding:72px 28px 92px}.board__heading{display:flex;justify-content:space-between;align-items:end;gap:32px;margin-bottom:28px}.section-kicker{color:#2f7b58}.board h2{margin:0;color:#153c29;font-size:clamp(2rem,4vw,2.8rem);letter-spacing:-.035em}.filters{display:flex;flex-wrap:wrap;gap:8px}.filters button{min-height:42px;padding:0 17px;border:1px solid #cbd8d0;border-radius:999px;background:#fff;color:#385246;font:700 .78rem/1 Inter,sans-serif;cursor:pointer;transition:160ms ease}.filters button:hover{border-color:#2f7b58;color:#1d6242}.filters button:focus-visible{outline:3px solid rgba(47,123,88,.3);outline-offset:2px}.filters button.is-active{border-color:#1d6242;background:#1d6242;color:#fff}.announcement-list{overflow:hidden;border:1px solid #d3ded7;border-radius:16px;background:#fff;box-shadow:0 16px 50px rgba(18,54,38,.07)}.announcement{position:relative;display:grid;grid-template-columns:112px minmax(0,1fr);gap:30px;padding:31px 34px;border-bottom:1px solid #e2e9e5}.announcement:last-child{border-bottom:0}.announcement--featured{background:linear-gradient(90deg,#f0faf4,#fff 72%)}.announcement--featured:before{position:absolute;inset:0 auto 0 0;width:5px;background:#2f9364;content:''}.announcement__date{display:flex;flex-direction:column;justify-content:center;align-items:center;align-self:start;min-height:86px;border-right:1px solid #dbe4df;color:#173d2b}.announcement__date span{font-size:2rem;font-weight:800;line-height:1}.announcement__date small{margin-top:7px;color:#708078;font-size:.72rem;font-weight:800;letter-spacing:.1em}.announcement__meta{display:flex;align-items:center;gap:13px;margin-bottom:11px}.category{padding:5px 9px;border-radius:4px;background:#e3f1e9;color:#206444;font-size:.7rem;font-weight:800;letter-spacing:.07em;text-transform:uppercase}.pinned{display:inline-flex;align-items:center;gap:4px;color:#6c7a73;font-size:.72rem;font-weight:700}.pinned svg{width:14px;fill:currentColor}.announcement h3{margin:0 0 9px;color:#173d2b;font:700 clamp(1.15rem,2.2vw,1.42rem)/1.25 'Instrument Sans',Inter,sans-serif;letter-spacing:-.018em}.announcement__content>p{max-width:760px;color:#617068;font-size:.9rem;line-height:1.55}.announcement__location{display:flex;align-items:center;gap:7px;margin-top:16px;color:#365c49;font-size:.76rem;font-weight:700}.announcement__location svg{width:16px;fill:#3c8962}.board__footnote{margin-top:15px;color:#75827b;font-size:.75rem;text-align:right}
.announcement__footer{display:flex;align-items:center;justify-content:space-between;gap:20px}.expand-button{display:inline-flex;align-items:center;gap:7px;padding:9px 12px;border:1px solid #c4d8cc;border-radius:7px;background:#fff;color:#246846;font:700 .75rem/1 Inter,sans-serif;cursor:pointer}.expand-button:hover{border-color:#2f7b58;background:#f0f8f3}.expand-button:focus-visible,.expanded-card__close:focus-visible{outline:3px solid rgba(47,123,88,.35);outline-offset:2px}.expand-button svg{width:15px;fill:currentColor}.modal-backdrop{position:fixed;z-index:2000;inset:0;display:grid;place-items:center;box-sizing:border-box;padding:24px;background:rgba(4,24,15,.78);backdrop-filter:blur(6px)}.expanded-card{position:relative;box-sizing:border-box;width:min(760px,100%);max-height:calc(100vh - 48px);max-height:calc(100dvh - 48px);overflow-y:auto;overscroll-behavior:contain;overflow-wrap:anywhere;padding:0 56px 38px;border-top:7px solid #2f9364;border-radius:16px;background:#fff;box-shadow:0 28px 90px rgba(0,0,0,.32);color:#18382b;text-align:left}.expanded-card__close{flex-shrink:0;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:#edf4f0;color:#214c37;cursor:pointer}.expanded-card__close:hover{background:#dcebe3}.expanded-card__close svg{width:22px;fill:currentColor}.expanded-card__banner{display:flex;align-items:center;gap:12px}.expanded-card__date{margin:28px 0 10px;color:#3b7d59;font-size:.76rem;font-weight:800;letter-spacing:.13em}.expanded-card h2{max-width:620px;margin:0;color:#153c29;font-size:clamp(2rem,5vw,3.25rem);line-height:1.08;letter-spacing:-.04em}.expanded-card__copy{margin-top:25px;color:#566a60;font-size:1rem;line-height:1.75}.expanded-card__location{display:flex;align-items:center;gap:14px;margin-top:34px;padding:19px 20px;border-radius:10px;background:#eef6f1}.expanded-card__location>svg{width:27px;fill:#2f7b58}.expanded-card__location small,.expanded-card__location strong{display:block}.expanded-card__location small{margin-bottom:3px;color:#6d7d75;font-size:.65rem;font-weight:800;letter-spacing:.12em}.expanded-card__location strong{font-size:.9rem}.expanded-card__notice{margin-top:28px;color:#829087;font-size:.7rem;text-align:center}.modal-enter-active,.modal-leave-active{transition:opacity .2s ease}.modal-enter-active .expanded-card,.modal-leave-active .expanded-card{transition:transform .2s ease}.modal-enter-from,.modal-leave-to{opacity:0}.modal-enter-from .expanded-card,.modal-leave-to .expanded-card{transform:translateY(18px) scale(.98)}
@media(max-width:760px){.board{padding:52px 18px 68px}.board__heading{align-items:flex-start;flex-direction:column}.filters{width:100%;flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.filters button{flex:0 0 auto}.announcement{grid-template-columns:62px minmax(0,1fr);gap:17px;padding:25px 20px}.announcement__date{min-height:65px}.announcement__date span{font-size:1.55rem}.announcement__date small{font-size:.6rem}}
@media(max-width:440px){.announcement{grid-template-columns:1fr}.announcement__date{flex-direction:row;justify-content:flex-start;gap:7px;min-height:auto;padding-bottom:13px;border-right:0;border-bottom:1px solid #dbe4df}.announcement__date span{font-size:1rem}.announcement__date small{margin-top:0;font-size:.68rem}.announcement__footer{align-items:flex-start;flex-direction:column}}
.announcement{cursor:pointer;transition:background-color .16s ease,box-shadow .16s ease}.announcement:hover{background:#f3faf6;box-shadow:inset 4px 0 #2f9364}.announcement:focus-visible{z-index:1;outline:3px solid rgba(47,123,88,.42);outline-offset:-3px}
.instagram-embed{margin-top:28px;padding-top:24px;border-top:1px solid #dce6e0}.instagram-embed__heading{display:flex;align-items:center;gap:8px;margin-bottom:14px;color:#365c49;font-size:.78rem;font-weight:800}.instagram-embed__heading svg{width:19px;fill:currentColor}.instagram-embed iframe{display:block;width:100%;box-sizing:border-box;height:620px;border:1px solid #dce3df;border-radius:10px;background:#fff}
.load-error{padding:34px;color:#8a2f2f;text-align:center}

.view-switch{display:inline-flex;padding:4px;border:1px solid #cbd8d0;border-radius:10px;background:#e8efeb}.view-switch button{min-height:44px;padding:0 18px;border:0;border-radius:7px;background:transparent;color:#50655a;font:700 .78rem/1 Inter,sans-serif;cursor:pointer}.view-switch button.is-active{background:#fff;color:#1d6242;box-shadow:0 2px 8px rgba(19,60,40,.12)}.view-switch button:focus-visible{outline:3px solid rgba(47,123,88,.3);outline-offset:1px}.calendar-wrap{position:relative}.calendar-meta{display:flex;justify-content:space-between;align-items:center;padding:17px 20px;border:1px solid #d3ded7;border-bottom:0;border-radius:14px 14px 0 0;background:#fff;color:#173d2b}.calendar-meta strong{font-size:.9rem}.calendar-meta span{color:#6e7d75;font-size:.78rem;font-weight:700;text-transform:capitalize}.calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid #d3ded7;border-radius:0 0 14px 14px;background:#dfe7e2;box-shadow:0 16px 50px rgba(18,54,38,.07);gap:1px}.calendar__weekday{padding:12px;background:#153c29;color:#fff;font-size:.76rem;font-weight:800;text-align:center}.calendar__day{position:relative;min-height:130px;padding:12px;min-width:0;background:#fff}.calendar__number{display:grid;place-items:center;width:29px;height:29px;margin-bottom:10px;border-radius:50%;color:#52665b;font-size:.78rem;font-weight:800}.calendar-event{position:relative;display:flex;align-items:center;gap:7px;width:100%;margin-top:6px;padding:8px;border:0;border-radius:6px;background:#e8f4ed;color:#205b3c;font:700 .7rem/1.25 Inter,sans-serif;text-align:left;cursor:pointer}.calendar-event:hover,.calendar-event:focus-visible{background:#d8ecdf;outline:2px solid #3b8b62;outline-offset:1px}.calendar-event__dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:#2f9364}.calendar-event__label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.calendar-tooltip{position:absolute;z-index:10;left:50%;bottom:calc(100% + 10px);display:none;width:230px;padding:14px 15px;border-radius:9px;background:#092e20;box-shadow:0 12px 30px rgba(0,0,0,.25);color:#fff;line-height:1.35;transform:translateX(-50%);pointer-events:none}.calendar-tooltip:after{position:absolute;top:100%;left:50%;border:7px solid transparent;border-top-color:#092e20;content:'';transform:translateX(-50%)}.calendar-tooltip strong,.calendar-tooltip span{display:block}.calendar-tooltip strong{font-size:.76rem}.calendar-tooltip span{margin-top:6px;color:#bcd6c8;font-size:.68rem;font-weight:600}.calendar-event:hover .calendar-tooltip,.calendar-event:focus-visible .calendar-tooltip{display:block}
@media (max-width: 760px) {
  .view-switch { width: 100%; box-sizing: border-box; }
  .view-switch button { flex: 1; min-height: 44px; }
  .calendar-meta { flex-wrap: wrap; gap: 8px 14px; padding: 14px; }
  .calendar__weekday { padding: 10px 0; }
  .calendar__day { min-height: 62px; padding: 4px 1px; }
  .calendar__number { margin: 0 auto; }
  .calendar-event { justify-content: center; min-height: 38px; margin-top: 3px; padding: 0; }
  .calendar-event__label { display: none; }
  .calendar-event__dot { width: 10px; height: 10px; }
  .calendar-event:is(:hover, :focus-visible) .calendar-tooltip { display: none; }
}


.expanded-card__header {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-block: 8px;
  background: white;
}
.instagram-embed__heading a { color: #206444; text-decoration: underline; }
.announcement__content, .calendar-event { overflow-wrap: anywhere; }
/* Keep swipes inside the announcement until the reader closes it. */
:global(html:has(.modal-backdrop)) { overflow: hidden; }
.calendar__day:nth-child(7n+1) .calendar-tooltip { left: 0; transform: none; }
.calendar__day:nth-child(7n) .calendar-tooltip { left: auto; right: 0; transform: none; }
@media (max-width: 760px), (max-height: 500px) {
  .modal-backdrop { padding: 10px; grid-template-columns: minmax(0, 1fr); }
  .expanded-card { max-height: calc(100dvh - 20px); padding: 0 20px 24px; }
  .expanded-card__location { padding: 14px; gap: 10px; }
  .expanded-card__banner { flex-wrap: wrap; gap: 8px; }
  .expanded-card__date { margin-top: 16px; }
  .expanded-card h2 { font-size: clamp(24px, 6vw, 32px); }
  .expanded-card__copy { margin-top: 16px; line-height: 1.55; }
}
.board__status { padding: 32px 20px; text-align: center; color: #51675c; }
.board--preview {
  width: 100%;
  padding: clamp(44px, 5vw, 72px) max(22px, 6vw, (100% - 1120px) / 2);
  background: #fff;
  color: #18382b;
  text-align: left;
  letter-spacing: normal;
}
.board--preview .board__heading { align-items: center; gap: 12px; }
.board--preview h2 { font-size: clamp(30px, 3.4vw, 44px); }
.all-news {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #206444;
  font-size: 16px;
  font-weight: 700;
}
.all-news:hover { text-decoration: underline; text-underline-offset: 4px; }
.all-news:focus-visible { outline: 3px solid #397451; outline-offset: 5px; }
.board--preview .announcement-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 2vw, 24px);
  overflow: visible;
  border: 0;
  box-shadow: none;
}
.board--preview :is(.board__status, .load-error) { grid-column: 1 / -1; }
.board--preview .announcement {
  --card-padding: clamp(16px, 2vw, 26px);
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-rows: auto 1fr;
  gap: 18px 8px;
  padding: var(--card-padding);
  border: 1px solid #d3e3d9;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 6px 20px #173c270d;
}
.board--preview .announcement--featured {
  border-top: 3px solid #2f9364;
  padding-top: calc(var(--card-padding) - 2px);
  background: linear-gradient(#f1faf5, #fff 45%);
}
.board--preview .announcement--featured::before { display: none; }
.board--preview .announcement:is(:hover, :focus-visible) {
  border-color: #389365;
  box-shadow: 0 8px 24px #173c271c;
}
.board--preview .announcement__date {
  flex-direction: row;
  justify-content: flex-start;
  align-self: center;
  gap: 8px;
  min-height: 0;
  padding: 0;
  border: 0;
}
.board--preview .announcement__date span { font-size: 28px; }
.board--preview .announcement__date small { margin: 0; color: #496454; font-size: 12px; }
.preview-arrow {
  grid-area: 1 / 2;
  padding: 6px;
  border-radius: 50%;
  background: #e3f1e9;
  color: #206444;
}
.board--preview .announcement__content {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  padding-top: 18px;
  border-top: 1px solid #dbe8e0;
  overflow-wrap: anywhere;
}
.board--preview .announcement__meta { flex-wrap: wrap; gap: 8px; }
.board--preview h3 { font-size: clamp(20px, 1.8vw, 24px); text-wrap: balance; }
.board--preview .announcement__location { margin-top: auto; padding-top: 18px; }
.board--preview .announcement__location svg { flex-shrink: 0; }
.board--preview .announcement__content > p {
  text-wrap: pretty;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
@media (max-width: 760px) {
  .board--preview .board__heading { align-items: flex-start; }
  .board--preview .announcement-list { grid-template-columns: minmax(0, 1fr); }
}
</style>
