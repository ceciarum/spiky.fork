<script setup>
import { RouterLink } from 'vue-router'
import ceciaLogo from '../assets/ceciarum-logo.svg'
import mayaguezLogo from '../assets/ciapr-mayaguez-logo.png'
import ciaprLogo from '../assets/ciapr-logo.png'

const year = new Date().getFullYear()
const contacts = ['CIAPR Mayagüez', 'CECIA-RUM']
const pages = [
  { name: 'Inicio', path: '/' },
  { name: '¡Únete!', path: '/join' },
  { name: 'Acerca de', path: '/about' },
  { name: 'Anuncios', path: '/news' },
]
</script>

<template>
  <footer class="bot-bar" lang="es">
    <div class="bot-bar__inner">
      <div class="bot-bar__top">
        <div class="bot-bar__contacts">
          <section v-for="contact in contacts" :key="contact" class="bot-bar__contact">
            <h2 class="bot-bar__heading">{{ contact }}</h2>
            <address>
              <p>PO Box 3791<br />Mayagüez, PR<br />00681-3791</p>
              <a href="tel:+17875061938">(787) 506-1938</a>
              <a href="mailto:mayaguez@ciapr.org">mayaguez@ciapr.org</a>
            </address>
          </section>
        </div>

        <nav class="bot-bar__nav" aria-label="Navegación del pie de página">
          <h2 class="bot-bar__heading">Navegación</h2>
          <ul>
            <li v-for="page in pages" :key="page.path">
              <RouterLink :to="page.path">{{ page.name }}</RouterLink>
            </li>
          </ul>
        </nav>
      </div>

      <div class="bot-bar__logos">
        <img :src="mayaguezLogo" alt="CIAPR, Capítulo de Mayagüez" width="80" height="80" />
        <img
          class="bot-bar__chapter-logo"
          :src="ceciaLogo"
          alt="CECIA-RUM, Capítulo Estudiantil"
          width="74"
          height="74"
        />
        <img :src="ciaprLogo" alt="Colegio de Ingenieros y Agrimensores de Puerto Rico" width="80" height="80" />
      </div>

      <p class="bot-bar__copyright">
        ©{{ year }} Capítulo Estudiantil del Colegio de Ingenieros y Agrimensores de UPR Mayagüez
      </p>
    </div>
  </footer>
</template>

<style scoped>
.bot-bar {

  box-sizing: border-box;
  width: 100%;
  padding: 68px 24px 12px;
  background: linear-gradient(180deg, #2a915f 0%, #092e20 100%);
  color: #fff;
  font-family: Inter, Arial, sans-serif;
  font-size: 11px;
  line-height: 1.25;
  letter-spacing: normal;
  text-align: left;
}

.bot-bar__inner {
  max-width: 948px;
  margin: 0 auto;
}

.bot-bar__top,
.bot-bar__contacts {
  display: flex;
  align-items: flex-start;
}

.bot-bar__top {
  justify-content: space-between;
  gap: 40px;
}

.bot-bar__contacts {
  flex-wrap: wrap;
  gap: 30px;
}

.bot-bar__contact {
  min-width: 130px;
}

.bot-bar__heading {
  margin: 0 0 5px;
  color: inherit;
  font-family: inherit;
  font-size: 25px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: normal;
}

.bot-bar address {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  font-style: normal;
  font-size: 15px;
}

.bot-bar p {
  margin: 0;
}

.bot-bar a {
  color: inherit;
  text-decoration: none;
}

.bot-bar a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.bot-bar a:focus-visible {
  border-radius: 2px;
  outline: 2px solid currentColor;
  outline-offset: 4px;
}

.bot-bar__nav {
	font-size: 15px;
  min-width: 158px;
}

.bot-bar__nav ul {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.bot-bar__logos {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 12px;
  min-height: 104px;
  margin-top: 40px;
}

.bot-bar__logos img {
  display: block;
  flex-shrink: 0;
  object-fit: contain;
}

.bot-bar__chapter-logo {
  align-self: flex-start;
  border-radius: 50%;
  background: #fff;
}

.bot-bar .bot-bar__copyright {
  margin-top: 34px;
  text-align: center;
  line-height: 1.5;
}

@media (max-width: 600px) {
  .bot-bar {
    padding: 40px 24px 20px;
    font-size: 13px;
  }

  .bot-bar__top {
    flex-direction: column;
    gap: 28px;
  }

  .bot-bar__contacts {
    gap: 28px;
  }

  .bot-bar__nav ul {
    gap: 4px;
  }

  .bot-bar__nav a {
    display: inline-block;
    padding: 8px 0;
  }

  .bot-bar__logos {
    margin-top: 30px;
    gap: clamp(4px, 2vw, 12px);
  }

  .bot-bar .bot-bar__copyright {
    margin-top: 28px;
    font-size: 11px;
  }
}
</style>
