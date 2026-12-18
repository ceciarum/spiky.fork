<script setup>
import { getJoinFormUrl } from '../utils/joinForm.js'
import TopBar from '../components/topBar.vue'
import BottomBar from '../components/bottomBar.vue'
import NewsBoard from '../components/newsBoard.vue';
import JoinUs from '../components/joinUs.vue'
import SocialMedia from '../components/socialMedia.vue';

const formUrl = getJoinFormUrl()

</script>

<template>
  <TopBar />
  <main class="join-page" lang="es">
    <section class="join-panel" aria-labelledby="join-title">
      <div class="join-panel__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-7 16c0-4 3.1-7 7-7 1.1 0 2.1.2 3 .7l-1 1.8A5 5 0 0 0 7 20h5v2H5v-2Zm13-6v3h3v2h-3v3h-2v-3h-3v-2h3v-3h2Z" /></svg>
      </div>
      
      <h1 id="join-title">Únete a CECIA!</h1>

      <p class="join-panel__copy">Forma parte de una comunidad de futuros profesionales de la ingeniería y la agrimensura en el Recinto Universitario de Mayagüez.</p>

      <div class="membership-grid">
        <section class="membership-section" aria-labelledby="perks-title">
          <p class="membership-section__label">BENEFICIOS</p>
          <h2 id="perks-title">¿Qué incluye tu membresía?</h2>
          <ul class="perks-list">
            <li><span>01</span><div><strong>Sample 1</strong><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p></div></li>
            <li><span>02</span><div><strong>Sample 2</strong><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p></div></li>
          </ul>
        </section>

        <aside class="cost-card" aria-labelledby="cost-title">
          <p class="membership-section__label">COSTO</p>
          <h2 id="cost-title">$XX /año</h2>
          <p>La cuota vigente y las instrucciones de pago se indican en el formulario de solicitud.</p>
          <strong>Confirma el costo antes de enviar. No se realiza ningún pago desde este sitio web.</strong>
          
        </aside>
      </div>

      <div class="application-area">
        <h2>¿Listo para unirte?</h2>
        <p v-if="formUrl">Completa la solicitud oficial. El formulario se abrirá en una pestaña nueva.</p>
        <a v-if="formUrl" class="form-button" :href="formUrl" target="_blank" rel="noopener noreferrer">Completar solicitud en Google Forms</a>
        <div v-else class="configuration-notice" role="status">El formulario estará disponible próximamente.</div>
      </div>
    </section>
  </main>
  <hr />
  <NewsBoard preview />
  <hr />
  <template v-if="formUrl">
    <JoinUs :form-url="formUrl" />
    <hr />
  </template>
  <SocialMedia />
  <hr />
  <BottomBar />
</template>

<style scoped>
hr {
  position: relative;
  margin: 0;
  border: 0;
  height: 5px;
  background: #008031;
}
.join-page{display:grid;place-items:center;box-sizing:border-box;min-height:650px;padding:84px 24px;background:radial-gradient(circle at 20% 15%,rgba(72,154,105,.14),transparent 30%),linear-gradient(145deg,#f3f8f5,#dcece3);color:#153c29;text-align:center}.join-panel{box-sizing:border-box;width:min(680px,100%);padding:58px 54px 52px;border:1px solid #d1e0d7;border-top:7px solid #2f9364;border-radius:18px;background:#fff;box-shadow:0 24px 70px rgba(13,62,38,.13)}.join-panel__icon{display:grid;place-items:center;width:66px;height:66px;margin:0 auto 24px;border-radius:50%;background:#e7f3eb}.join-panel__icon svg{width:32px;fill:#27754f}.join-panel__eyebrow{margin:0 0 12px;color:#2f7b58;font-size:.72rem;font-weight:800;letter-spacing:.18em}.join-panel h1{margin:0;color:#153c29;font-size:clamp(2.5rem,7vw,4.7rem);line-height:1;letter-spacing:-.055em}.join-panel__copy{max-width:530px;margin:25px auto 0;color:#586b61;font-size:1rem;line-height:1.7}.redirect-status{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:25px;color:#37614c;font-size:.82rem;font-weight:700}.spinner{width:17px;height:17px;border:2px solid #b7d2c2;border-top-color:#27754f;border-radius:50%;animation:spin .8s linear infinite}.form-button,.home-link{display:inline-flex;justify-content:center;align-items:center;min-height:50px;margin-top:28px;padding:0 24px;border:0;border-radius:8px;background:#206444;color:#fff;font:800 .86rem/1 Inter,sans-serif;text-decoration:none;cursor:pointer;box-shadow:0 9px 24px rgba(24,88,55,.2)}.form-button:hover,.home-link:hover{background:#164d33}.form-button:focus-visible,.home-link:focus-visible{outline:3px solid rgba(32,100,68,.35);outline-offset:4px}.join-panel small{display:block;margin-top:17px;color:#78877f;font-size:.7rem}.configuration-notice{margin-top:27px;padding:15px;border-radius:8px;background:#edf4f0;color:#3e5f4d;font-size:.82rem;font-weight:750}@keyframes spin{to{transform:rotate(360deg)}}@media(max-width:600px){.join-page{min-height:560px;padding:52px 18px}.join-panel{padding:45px 23px 40px}.form-button{width:100%}}@media(prefers-reduced-motion:reduce){.spinner{animation:none}}
.join-panel{width:min(1060px,100%)}.membership-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(260px,.75fr);gap:26px;margin-top:48px;text-align:left}.membership-section,.cost-card{padding:30px;border:1px solid #dce7e1;border-radius:12px;background:#fbfdfc}.membership-section__label{margin:0 0 8px;color:#2f7b58;font-size:.67rem;font-weight:800;letter-spacing:.16em}.membership-section h2,.cost-card h2,.application-area h2{margin:0;color:#153c29;font-size:1.45rem;letter-spacing:-.025em}.perks-list{display:grid;grid-template-columns:1fr 1fr;gap:26px 22px;margin:28px 0 0;padding:0;list-style:none}.perks-list li{display:flex;gap:13px}.perks-list li>span{display:grid;place-items:center;flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:#e3f1e9;color:#26734d;font-size:.63rem;font-weight:800}.perks-list strong{display:block;color:#244c38;font-size:.86rem}.perks-list p{margin:7px 0 0;color:#697970;font-size:.76rem;line-height:1.5}.cost-card{background:#153c29;color:#fff}.cost-card .membership-section__label{color:#8fdaad}.cost-card h2{color:#fff}.cost-card>p{margin:22px 0;color:#c8ddd2;font-size:.82rem;line-height:1.65}.cost-card>strong{display:block;padding:16px;border-radius:8px;background:rgba(255,255,255,.09);font-size:.8rem}.cost-card>small{margin-top:15px;color:#a8c5b5}.application-area{margin-top:30px;padding:34px;border-radius:12px;background:#e8f4ed}.application-area>p{margin:10px 0 0;color:#617269;font-size:.84rem}.application-area .form-button{margin-top:24px}.application-area .configuration-notice{max-width:440px;margin:24px auto 0}@media(max-width:800px){.membership-grid{grid-template-columns:1fr}.perks-list{grid-template-columns:1fr}}@media(max-width:600px){.membership-section,.cost-card,.application-area{padding:24px 20px}.application-area .form-button{box-sizing:border-box;width:100%;height:auto;min-height:52px;padding:14px 18px;line-height:1.35}}
@media (max-width: 960px) {
  .perks-list { grid-template-columns: 1fr; }
}
@media (max-width: 440px) {
  .join-page { padding: 28px 12px; }
  .join-panel { padding: 30px 14px; overflow-wrap: anywhere; }
  .membership-grid { margin-top: 28px; gap: 16px; }
  .membership-section, .cost-card, .application-area { padding: 20px 14px; }
}
</style>
