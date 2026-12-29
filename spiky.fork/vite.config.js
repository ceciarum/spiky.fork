import { execFileSync } from 'node:child_process'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

function siteVersion() {
  const git = (...args) => execFileSync('git', args, {
    cwd: import.meta.dirname,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()

  try {
    if (git('rev-parse', '--is-shallow-repository') === 'true') {
      throw new Error('Full Git history is required to count commits.')
    }
    const count = git('rev-list', '--count', 'HEAD')
    return `beta 0.${count - 1}`
  } catch (error) {
    // A source archive or shallow checkout cannot provide a reliable version.
    console.warn('Omitting the site version:', error.message)
    return null
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  define: { __SITE_VERSION__: JSON.stringify(siteVersion()) },
})
