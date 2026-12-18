<script setup>
import { RouterLink } from 'vue-router'
defineProps({ formUrl: { type: String, default: '' } })
</script>

<template>
  <section class="join-us" aria-labelledby="join-us-title">
    <div class="join-us__content">
      <h2 id="join-us-title">Construye, conecta y crece con nosotros.</h2>
      <p>
        {{ formUrl ? 'Completa la solicitud de interés para unirte a CECIA-RUM.' : 'Conoce los beneficios de la membresía y cómo unirte a CECIA-RUM.' }}
      </p>
      <a v-if="formUrl" class="join-us__link" :href="formUrl">Completar solicitud</a>
      <RouterLink v-else class="join-us__link" to="/join">Quiero unirme</RouterLink>
    </div>
    <div class="join-us__mark" aria-hidden="true">CECIA</div>
  </section>
</template>

<style scoped>
.join-us{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:48px;box-sizing:border-box;width:100%;padding:76px max(28px,calc((100% - 1120px)/2));overflow:hidden;background:#e8f4ed;color:#153c29;text-align:left}.join-us__content{position:relative;z-index:1;max-width:690px}.join-us__eyebrow{margin:0 0 14px;color:#2f7b58;font-size:.72rem;font-weight:800;letter-spacing:.16em}.join-us h2{margin:0;font-size:clamp(2.1rem,5vw,4rem);line-height:1.02;letter-spacing:-.045em}.join-us__content>p:not(.join-us__eyebrow){max-width:610px;margin-top:22px;color:#51675c;font-size:1rem;line-height:1.65}.join-us__link{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:30px;padding:0 22px;border-radius:8px;background:#206444;color:#fff;font-size:.88rem;font-weight:800;text-decoration:none;box-shadow:0 8px 20px rgba(23,75,49,.18)}.join-us__link:hover{background:#164d33}.join-us__link:focus-visible{outline:3px solid rgba(32,100,68,.35);outline-offset:4px}.join-us__mark{color:rgba(32,100,68,.09);font-size:clamp(5rem,14vw,11rem);font-weight:900;letter-spacing:-.08em;line-height:1;user-select:none}@media(max-width:760px){.join-us{grid-template-columns:1fr;padding:56px 24px}.join-us__mark{position:absolute;right:-18px;bottom:-15px}.join-us__content{z-index:1}}
</style>
