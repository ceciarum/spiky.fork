
<script setup>
import TopBar  from '../components/topBar.vue';
import WelcomePoster from '../components/welcomePoster.vue';
import ReusableTitleTextIcon from '../components/reusableTitleTextIcon.vue';
import missionIcon from '../assets/mission.svg';
import visionIcon from '../assets/vision.svg';
import BottomBar from '../components/bottomBar.vue';
import BoardMembers from '../components/boardMembers.vue';
import JoinUs from '../components/joinUs.vue';

const missionText = `Lorem ipsum dolor sit amet, consectetur adipiscing elit.
Aenean sollicitudin sapien purus, vel ultrices sapien viverra id.
Suspendisse sed lorem vitae felis sagittis egestas.
Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.
Donec arcu massa, vehicula vitae massa id, commodo cursus dolor.
Curabitur tempus diam nulla, convallis ultrices nunc interdum egestas.
Quisque vitae lectus eu turpis viverra tincidunt. Nulla non elit nec tortor sodales porta.
Cras ante lacus, posuere vitae odio ut, gravida aliquam tellus.`;

const visionText = `Lorem ipsum dolor sit amet, consectetur adipiscing elit.
Aenean sollicitudin sapien purus, vel ultrices sapien viverra id.
Suspendisse sed lorem vitae felis sagittis egestas.
Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.
Donec arcu massa, vehicula vitae massa id, commodo cursus dolor.
Curabitur tempus diam nulla, convallis ultrices nunc interdum egestas.
Quisque vitae lectus eu turpis viverra tincidunt. Nulla non elit nec tortor sodales porta.
Cras ante lacus, posuere vitae odio ut, gravida aliquam tellus.`;
</script>

<template>
    <TopBar />
    <WelcomePoster />
    <ReusableTitleTextIcon
      id="about"
      title="Nuestra Misión"
      :text="missionText"
      :icon="missionIcon"
      leftmost="text"
    />
    <ReusableTitleTextIcon
      id="about2"
      title="Nuestra Visión"
      :text="visionText"
      :icon="visionIcon"
      leftmost="icon"
    />
   

   <BoardMembers />
   <JoinUs />
   <BottomBar />
</template>
