<template>
	<header class="top-bar">

		<a class="top-bar__brand" href="/" aria-label="Home">
			<img class="cecia" src="../assets/ceciarum-logo.svg" alt="Logo">
		</a>
		<div class="title-subtitle-container">
        <p class="title">CECIA - RUM </p>
		<p class="subtitle"><br>Capítulo Estudiantil del 
			<br> Colegio de Ingenieros y Agrimensores de Puerto Rico
			<br>Universidad de Puerto Rico - Mayagüez</p>
		</div>
		

		
<nav class="top-bar__nav" aria-label="Main navigation">
  <RouterLink
    v-for="page in visiblePages"
    :key="page.path"
    :to="page.path"
  >
    {{ page.name }}
  </RouterLink>
</nav>

		<div class="menu">
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="50px" width="50px" fill="#266E49"><path d="M3,18V16H21v2H3Zm0-5V11H21v2H3ZM3,8V6H21V8H3Z"/></svg>
		</div>

		<div class="header-low-poly">
			<img src="../assets/header-low-poly.svg" alt="Logo">
		</div>

	</header>
</template>


<script setup>

import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const pages = [
  { name: 'Inicio', path: '/' },
  { name: 'Anuncios', path: '/news' },
  { name: 'Acerca de', path: '/about' },
  { name: 'Únete!', path: '/join' }
]

const visiblePages = computed(() => {
  return pages.filter(page => page.path !== route.path)
})


</script>

<style scoped>
@media (max-width: 960px) {
  .top-bar {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 6px 10px;
    padding: 8px 16px;
    border-bottom-width: 4px;
  }
  .cecia { display: block; width: 52px; }
  .title { font-size: 22px; line-height: 1.2; margin: 0; }
  .subtitle, .header-low-poly { display: none; }
  .top-bar__nav {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
  }
  .top-bar__nav a {
    padding: 14px 2px;
    font-size: 14px;
    line-height: 1.2;
    white-space: nowrap;
  }
}
@media (min-width: 540px) and (max-width: 960px) and (max-height: 500px) {
  .top-bar { grid-template-columns: auto auto 1fr; padding: 6px 10px; }
  .top-bar__nav { grid-column: 3; }
  .title { font-size: 18px; }
  .cecia { width: 42px; }
}
</style>
