<script setup>
import TopBar from '../components/topBar.vue'
import ReusableTitleTextIcon from '../components/reusableTitleTextIcon.vue'
import BoardMembers from '../components/boardMembers.vue'
import JoinUs from '../components/joinUs.vue'
import BottomBar from '../components/bottomBar.vue'
import teamIcon from '../assets/team.svg'
import workshopsIcon from '../assets/workshops.svg'
import { mission, vision } from '../data/principles.js'
import campusPhoto from '../assets/celis.jpg'
import { getJoinFormUrl } from '../utils/joinForm.js'
import SocialMedia from '../components/socialMedia.vue';

const formUrl = getJoinFormUrl()
const goals = [
  {
    title: 'Acercar la profesión al salón de clases',
    text: 'Invitar a profesionales de la ingeniería y la agrimensura a compartir cómo toman decisiones en proyectos reales.',
  },
  {
    title: 'Aprender entre disciplinas',
    text: 'Organizar talleres en los que estudiantes de distintos programas trabajen juntos en un mismo problema.',
  },
  {
    title: 'Servir a la comunidad',
    text: 'Colaborar con organizaciones de Mayagüez para identificar necesidades y proponer proyectos de servicio estudiantil.',
  },
]
</script>

<template>
  <div class="about-header">
    <TopBar />
    <hr />
  </div>
  <div class="about-page" lang="es">
    <section class="intro" aria-labelledby="about-title">
      <img class="intro__image" :src="campusPhoto" alt="" fetchpriority="high" />
      <div class="content">
        <h1 id="about-title">Somos CECIA-RUM</h1>
        <RouterLink class="intro__link" to="/about#board">
          Conoce a la directiva
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 4v16m-7-7 7 7 7-7" />
          </svg>
        </RouterLink>
      </div>
    </section>

    <hr />
    <div class="content principles">
      <ReusableTitleTextIcon
        compact
        title="¿Quiénes somos?"
        :icon="teamIcon"
        text="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. "
      />
      <hr />
      <ReusableTitleTextIcon
        compact
        title="¿Qué hacemos?"
        :icon="workshopsIcon"
        text="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
      />
      <hr class="row-divider" />
      <ReusableTitleTextIcon compact v-bind="mission" />
      <hr />
      <ReusableTitleTextIcon compact v-bind="vision" />
    </div>

    <hr />
    <BoardMembers directory />
    <hr />

    <section class="content goals" aria-labelledby="goals-title">
      <h2 id="goals-title">Nuestras metas</h2>
      <ol>
        <li v-for="(goal, index) in goals" :key="goal.title">
          <span aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <div>
            <h3>{{ goal.title }}</h3>
            <p>{{ goal.text }}</p>
          </div>
        </li>
      </ol>
    </section>
    <hr />
    <JoinUs :form-url="formUrl" />
  </div>
  <hr />
  <SocialMedia />
  <hr />
  <BottomBar />
</template>

<style scoped>
.about-header {
  position: sticky;
  top: 0;
  z-index: 1000;
}
.about-header .top-bar { position: relative; border-bottom: 0; }
hr {
  position: relative;
  margin: 0;
  border: 0;
  height: 5px;
  background: #008031;
}
.about-page {
  --gutter: clamp(22px, 6vw, 88px);
  --section-space: clamp(48px, 6vw, 84px);
  color: #153c29;
  background: #fff;
  letter-spacing: normal;
}
.content {
  width: min(1120px, 100% - 2 * var(--gutter));
  margin-inline: auto;
  text-align: left;
}
.intro {
  position: relative;
  isolation: isolate;
  background: #092e20;
  padding-block: clamp(62px, 7vw, 108px);
  color: white;
}
.intro__image, .intro::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}
.intro__image { object-fit: cover; object-position: center 48%; }
.intro::after {
  content: '';
  background: linear-gradient(90deg, #082d20fa, #0b3526e6 34%, #0c382bb0 52%, #0d31220d 87%);
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #b4f0cd;
  font: 700 12px/1.5 Montserrat, Arial, sans-serif;
  letter-spacing: .18em;
  text-transform: uppercase;
}
.eyebrow::before { content: ''; width: 36px; height: 2px; background: currentColor; }
.intro h1 {
  margin: 20px 0 24px;
  color: inherit;
  font: 700 clamp(42px, 5vw, 74px)/1.05 Montserrat, Arial, sans-serif;
  letter-spacing: -.045em;
  text-wrap: balance;
}
.intro__link {
  display: inline-flex;
  align-items: center;
  gap: 15px;
  padding: 14px 21px;
  border-radius: 8px;
  background: #fff;
  color: #17492f;
  font-size: 16px;
  font-weight: 700;
}
.intro__link:hover { background: #dbf6e6; }
.intro__link:focus-visible { outline: 3px solid #b4f0cd; outline-offset: 5px; }
.principles, .goals {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(32px, 6vw, 92px);
  padding-block: var(--section-space);
  align-items: start;
}
.principles {
  grid-template-columns: 1fr 1px 1fr;
  gap: clamp(16px, 2vw, 26px) clamp(16px, 3vw, 46px);
}
.principles hr { height: auto; align-self: stretch; }
.principles .row-divider { grid-column: 1 / -1; height: 1px; }
.goals { grid-template-columns: 1fr 2fr; }
.goals h2 {
  margin: 0;
  font-size: clamp(32px, 3.4vw, 46px);
  line-height: 1.12;
  letter-spacing: -.04em;
}
.goals ol { list-style: none; margin: 0; padding: 0; }
.goals li {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 24px;
}
.goals li + li {
  margin-top: 26px;
  padding-top: 26px;
  border-top: 1px solid #d4e5da;
}
.goals span { color: #297651; font: 600 18px/1.5 Montserrat, Arial, sans-serif; }
.goals h3 { margin: 0 0 8px; font-size: 22px; line-height: 1.3; letter-spacing: -.025em; }
.goals p { color: #405c4f; font-size: 17px; line-height: 1.6; }
@media (max-width: 800px) {
  .intro::after { background: linear-gradient(90deg, #082d20f5, #092e20b8); }
  .principles, .goals { grid-template-columns: 1fr; }
  .principles hr { height: 1px; }
  .goals li { gap: 16px; }
}
</style>
