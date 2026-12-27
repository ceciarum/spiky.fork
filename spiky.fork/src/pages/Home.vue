
<script setup>
import TopBar  from '../components/topBar.vue';
import WelcomePoster from '../components/welcomePoster.vue';
import ReusableTitleTextIcon from '../components/reusableTitleTextIcon.vue';
import { usePrinciples } from '../data/principles.js';
import BottomBar from '../components/bottomBar.vue';
import BoardMembers from '../components/boardMembers.vue';
import NewsBoard from '../components/newsBoard.vue';
import JoinUs from '../components/joinUs.vue';
import SocialMedia from '../components/socialMedia.vue';

const principles = usePrinciples()
</script>

<template>
  <div class="home-header">
    <TopBar />
    <hr />
  </div>
  <WelcomePoster />
  <hr />
  <div id="about" class="home-principles">
    <ReusableTitleTextIcon compact v-bind="principles.who" />
    <hr />
    <ReusableTitleTextIcon id="about2" compact v-bind="principles.what" />
  </div>
  <hr />
  <BoardMembers />
  <hr />
  <NewsBoard preview />
  <hr />
  <JoinUs />
  <hr />
  <SocialMedia />
  <hr />
  <BottomBar class="home-footer" />
</template>

<style scoped>
.home-header {
  position: sticky;
  top: 0;
  z-index: 1000;
}
.home-header .top-bar { position: relative; border-bottom: 0; }
.home-footer.bot-bar { border-top: 0; }
hr {
  position: relative;
  margin: 0;
  border: 0;
  height: 5px;
  background: #008031;
}
.home-principles {
  display: grid;
  grid-template-columns: 1fr 1px 1fr;
  align-items: start;
  gap: clamp(28px, 4vw, 56px);
  padding: clamp(44px, 5vw, 72px) max(6vw, (100% - 1120px) / 2);
  background: #fff;
  letter-spacing: normal;
}
.home-principles hr {
  height: auto;
  align-self: stretch;
}
@media (max-width: 800px) {
  .home-principles {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1px auto;
    padding-inline: max(22px, 6vw);
  }
}
</style>
