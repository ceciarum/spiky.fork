
import { createRouter, createWebHistory } from 'vue-router'

import Home from '../pages/Home.vue'
import About from '../pages/About.vue'
import News from '../pages/News.vue'
import Join from '../pages/Join.vue'

const routes = [
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../pages/Admin.vue')
  },
  {
    path: '/',
    name: 'home',
    component: Home
  },
  {
    path: '/about',
    name: 'about',
    component: About
  },
   {
    path: '/news',
    name: 'news',
    component: News
  },
  {
    path: '/join',
    name: 'join',
    component: Join
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to) {
    if (to.name === 'about' && to.hash === '#board') {
      return { el: '#board', top: 128 }
    }
    return { top: 0 }
  }
})

export default router
