import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/index.vue'),
    },
    {
      path: '/docs',
      name: 'docs',
      component: () => import('@/views/docs/index.vue'),
    },
    {
      path: '/hero',
      name: 'hero',
      component: () => import('@/views/hero/index.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
