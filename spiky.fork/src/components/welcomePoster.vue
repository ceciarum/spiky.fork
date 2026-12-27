<script setup>
import { useLanguage } from '../i18n/index.js'
const { t } = useLanguage()
</script>

<template>
  <section class="welcome-poster" aria-labelledby="welcome-title">
    <img src="../assets/celis.jpg" alt="" fetchpriority="high" />
    <div class="welcome-poster__content">
      <h1 id="welcome-title">CECIA - RUM</h1>
      <p>{{ t.chapter }}<br />{{ t.college }}</p>
      <a href="#about" class="join-us__link">{{ t.learn }}</a>
    </div>
  </section>
</template>

<style scoped>
.welcome-poster {
  position: relative;
  isolation: isolate;
  overflow: clip;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  min-height: 600px;
  padding: 40px 16px;
  color: #fff;
  background: #092e20;
  text-align: center;
}
.welcome-poster img {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(.55) blur(10px);
}
.welcome-poster__content { font-family: Montserrat, sans-serif; }
.welcome-poster h1 {
  margin: 0;
  color: inherit;
  font: 600 clamp(32px, 10vw, 100px)/1.12 Montserrat, sans-serif;
  letter-spacing: -.035em;
}
.welcome-poster p {
  margin-top: 18px;
  font: 600 clamp(18px, 3vw, 24px)/1.35 'Instrument Sans', sans-serif;
  text-wrap: balance;
}
.join-us__link {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  box-sizing: border-box;
  margin-top: clamp(24px, 4vw, 48px);
  padding: clamp(12px, 2vw, 20px) clamp(24px, 4vw, 40px);
  border-radius: 8px;
  background: #206444;
  font-size: clamp(20px, 3.2vw, 35px);
  font-weight: 500;
  box-shadow: 0 8px 20px rgba(23,75,49,.18);
}
.join-us__link:hover { background: #164d33; }
.join-us__link:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
@media (max-width: 1024px), (max-height: 650px) {
  .welcome-poster { min-height: clamp(300px, 58svh, 520px); }
}
@media (max-height: 480px) {
  .welcome-poster { min-height: 0; padding-block: 24px; }
  .welcome-poster h1 { font-size: clamp(32px, 7vw, 48px); }
  .welcome-poster p { margin-top: 10px; font-size: 17px; }
  .join-us__link { margin-top: 16px; font-size: 18px; padding: 10px 24px; }
}
</style>
