<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  member: { type: Object, required: true },
  showInitials: Boolean,
  compact: Boolean,
})
const initials = computed(() => {
  const names = props.member.name.split(/\s+/)
  return (names[0][0] + (names.length > 1 ? names.at(-1)[0] : '')).toUpperCase()
})
const photoFailed = ref(false)
watch(() => props.member.photo, () => { photoFailed.value = false })
</script>

<template>
  <article
    class="member-card"
    :class="{ 'member-card--compact': compact }"
  >
    <div class="member-card__position" :style="{ color: member.color }">{{ member.position }}</div>
    <div class="member-card__portrait">
      <img
        v-if="member.photo && !photoFailed"
        :src="member.photo"
        :alt="`Retrato de ${member.name}`"
        loading="lazy"
        decoding="async"
        @error="photoFailed = true"
      />
      <div v-else-if="showInitials" class="member-card__initials" aria-hidden="true">
        {{ initials }}
      </div>
      <div v-else class="member-card__placeholder" aria-label="Fotografía no disponible" role="img">
        <svg viewBox="0 0 160 180" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="29" />
          <path d="M26 160v-16a54 54 0 0 1 108 0v16" />
        </svg>
      </div>
    </div>
    <div class="member-card__details">
      <h3>{{ member.name }}</h3>
      <p>{{ member.degree }}</p>
    </div>
  </article>
</template>

<style scoped>
.member-card__initials {
  display: grid;
  place-items: center;
  height: 100%;
  background: linear-gradient(145deg, #e3f2e9, #c7e4d5);
  color: #206444;
  font: 600 clamp(36px, 4vw, 58px)/1 Montserrat, Arial, sans-serif;
  letter-spacing: -.05em;
}
.member-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #dce8df;
  border-top: 3px solid #266e49;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 8px 24px #173c2710;
  text-align: center;
}
.member-card__position {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 64px;
  box-sizing: border-box;
  padding: 16px;
  color: #266e49;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.member-card__portrait {
  aspect-ratio: 1 / 1.05;
  margin: 0 16px;
  overflow: hidden;
  border-radius: 10px;
  background: #eaf2ed;
}
.member-card__portrait img,
.member-card__placeholder { display: block; width: 100%; height: 100%; }
.member-card__portrait img { object-fit: cover; object-position: center 30%; }
.member-card__placeholder {
  display: grid;
  place-items: center;
  background: radial-gradient(circle at 50% 35%, #f8fcf9, #dfebe3);
}
.member-card__placeholder svg {
  width: 58%;
  stroke: #789984;
  stroke-width: 2;
  stroke-linecap: round;
}
.member-card__details { padding: 22px 18px 26px; overflow-wrap: anywhere; }
.member-card h3 {
  margin: 0 0 10px;
  color: #153c29;
  font-family: inherit;
  font-size: 20px;
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.4px;
}
.member-card p { margin: 0; color: #5c7063; font-size: 13px; line-height: 1.6; }
.member-card--compact {
  border-top: 2px solid #88b59b;
  border-radius: 12px;
  box-shadow: 0 4px 12px #173c270a;
}
.member-card--compact .member-card__position {
  min-height: 64px;
  padding: 7px 9px;
  font-size: 13.8px;
  line-height: 1.25;
  text-wrap: balance;
}
.member-card--compact .member-card__portrait {
  width: min(62%, 110px);
  margin: 0 auto;
}
.member-card--compact .member-card__initials { font-size: 32px; }
.member-card--compact .member-card__details { padding: 13px 9px 15px; }
.member-card--compact h3 { margin-bottom: 5px; font-size: 18.4px; }
.member-card--compact p { font-size: 13.8px; line-height: 1.35; text-wrap: balance; }
@media (max-width: 540px) {
  .member-card {
    display: grid;
    grid-template-columns: 30% minmax(0, 1fr);
    align-content: center;
    align-items: center;
    gap: 5px 16px;
    padding: 18px 16px;
    text-align: left;
  }
  .member-card .member-card__portrait {
    grid-area: 1 / 1 / 3 / 2;
    margin: 0;
    width: 100%;
  }
  .member-card .member-card__position {
    padding: 0;
    min-height: 0;
    justify-content: start;
    font-size: 13px;
  }
  .member-card .member-card__details { padding: 0; }
  .member-card h3 { font-size: 18px; margin-bottom: 4px; }
  .member-card p { line-height: 1.4; }
  .member-card--compact {
    grid-template-columns: 55px minmax(0, 1fr);
    gap: 2px 12px;
    padding: 10px 14px;
  }
  .member-card--compact .member-card__position { font-size: 13.8px; }
  .member-card--compact .member-card__initials { font-size: 22px; }
  .member-card--compact h3 { font-size: 17.25px; margin-bottom: 2px; }
  .member-card--compact p { text-wrap: wrap; }
}
</style>
