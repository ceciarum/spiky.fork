<script setup>
import { useLanguage } from '../i18n/index.js'
import NewsBoard from '../components/newsBoard.vue'
import TopBar from '../components/topBar.vue'
import BottomBar from '../components/bottomBar.vue'
import celisImage from '../assets/celis.jpg'
import JoinUs from '../components/joinUs.vue';
import SocialMedia from '../components/socialMedia.vue';
const { t } = useLanguage()
</script>

<template>
  <TopBar />
  <main class="news-page">
    <section class="news-hero" :style="{ '--hero-image': `url(${celisImage})` }" aria-labelledby="news-title">
      <div class="news-hero__inner">
        <div>
          <h1 id="news-title">{{ t.nav.news }}</h1>
          <p class="news-intro">{{ t.newsIntro }}</p>
        </div>
      </div>
    </section>
    <hr>
    <NewsBoard />
  </main>
    <hr />
  <JoinUs />
  <hr />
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
.news-page{background:#f4f7f5;color:#18382b;text-align:left}.news-hero{position:relative;overflow:hidden;padding:88px 28px 78px;background:radial-gradient(circle at 85% 5%,rgba(133,203,163,.22),transparent 25%),linear-gradient(135deg,#092e20,#174e38);color:#fff}.news-hero:after{position:absolute;right:-100px;bottom:-220px;width:520px;height:520px;border:1px solid rgba(255,255,255,.12);border-radius:50%;box-shadow:0 0 0 70px rgba(255,255,255,.025),0 0 0 140px rgba(255,255,255,.02);content:''}.news-hero__inner{width:min(1120px,100%);margin:0 auto}.news-hero__inner{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr);align-items:end;gap:70px}.eyebrow,.section-kicker{margin:0 0 15px;font-size:.76rem;font-weight:800;letter-spacing:.16em}.eyebrow{color:#9de1b9}.news-hero h1{margin:0;color:#fff;font-family:'Instrument Sans',Inter,sans-serif;font-size:clamp(3.4rem,8vw,6.5rem);line-height:.94;letter-spacing:-.055em}.news-intro{max-width:620px;margin-top:28px;color:#d6e9df;font-size:1.08rem;line-height:1.65}.read-only-note{display:flex;gap:16px;align-items:flex-start;padding:21px;border:1px solid rgba(255,255,255,.18);border-radius:14px;background:rgba(255,255,255,.08);backdrop-filter:blur(8px)}.read-only-note svg{flex:0 0 auto;width:27px;fill:#9de1b9}.read-only-note strong,.read-only-note span{display:block}.read-only-note strong{margin-bottom:5px;font-size:.94rem}.read-only-note span{color:#c5dcd0;font-size:.82rem;line-height:1.45}
@media(max-width:760px){.news-hero{padding:64px 22px 58px}.news-hero__inner{grid-template-columns:1fr;gap:36px}.read-only-note{max-width:380px}}
.news-hero{isolation:isolate;background:#092e20}.news-hero:before{position:absolute;z-index:0;inset:-24px;background-image:linear-gradient(110deg,rgba(3,38,24,.9),rgba(9,65,41,.62)),var(--hero-image);background-position:center;background-size:cover;filter:blur(10px);content:''}.news-hero:after{display:none}.news-hero__inner{z-index:1}
.news-hero h1:lang(en) { font-size: clamp(28px, 9.5vw, 106px); overflow-wrap: anywhere; }
.announcement__content > p,
.expanded-card__copy {
  white-space: pre-line;
}
</style>
