<script setup>
import { useLanguage } from '../i18n/index.js'
// Add the full profile URLs to activate each link.
const profiles = [
  { name: 'Instagram', url: 'https://www.instagram.com/cecia_rum/' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/cap%C3%ADtulo-estudiantil-del-colegio-de-ingenieros-y-agrimensores-cecia-upr-mayag%C3%BCez/home/?viewAsMember=true' },
]
const { t } = useLanguage()
</script>

<template>
  <section class="social" aria-labelledby="social-title">
    <h2 id="social-title">{{ t.follow }}</h2>
    <div class="social__profiles">
      <component
        v-for="profile in profiles"
        :key="profile.name"
        :is="profile.url ? 'a' : 'div'"
        v-bind="profile.url ? { href: profile.url, target: '_blank', rel: 'noopener noreferrer' } : {}"
        class="social__profile"
      >
        <svg v-if="profile.name === 'Instagram'" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" stroke="currentColor" stroke-width="2" />
          <circle cx="12" cy="12" r="4.7" stroke="currentColor" stroke-width="2" />
          <circle cx="18" cy="6" r="1.3" fill="currentColor" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="1" y="1" width="22" height="22" rx="3" />
          <circle cx="6.5" cy="6.5" r="1.8" fill="white" />
          <path fill="white" d="M5 10h3v9H5zm5 0h3v1.2c.6-1 1.6-1.5 3-1.5 2.6 0 3.5 1.7 3.5 4.3v5h-3v-4.6c0-1.4-.4-2.1-1.6-2.1-1.3 0-1.9.9-1.9 2.3V19h-3z" />
        </svg>
        <span>
          {{ profile.name }}
          <small>{{ profile.url ? t.profile : t.soon }}</small>
        </span>
      </component>
    </div>
  </section>
</template>

<style scoped>
.social {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  padding: clamp(40px, 5vw, 64px) max(22px, 6vw, (100% - 1120px) / 2);
  background: #fff;
  color: #153c29;
  text-align: left;
  letter-spacing: normal;
}
.social h2 {
  margin: 0;
  font-size: clamp(30px, 3.4vw, 44px);
  letter-spacing: -.035em;
  line-height: 1.15;
}
.social__profiles {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.social__profile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px clamp(18px, 2.5vw, 34px);
  border: 1px solid #d3e3d9;
  border-radius: 14px;
  background: #f5faf7;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
}
.social__profile svg { width: 32px; height: 32px; color: #206444; }
.social__profile small { display: block; margin-top: 3px; color: #51675c; font-size: 14px; font-weight: 500; }
a.social__profile:hover { border-color: #397451; background: #e8f4ed; }
a.social__profile:focus-visible { outline: 3px solid #397451; outline-offset: 4px; }
@media (max-width: 820px) {
  .social { flex-direction: column; }
  .social__profiles { width: min(100%, 470px); gap: 12px; }
  .social__profile { flex-direction: column; text-align: center; padding: 18px 6px; gap: 8px; }
}
</style>
