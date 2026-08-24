import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import Login from '../views/Login.vue'
import Home from '../views/Home.vue'
import Module from '../views/Module.vue'
import Quiz from '../views/Quiz.vue'
import Dashboard from '../views/Dashboard.vue'
import Account from '../views/Account.vue'

const routes = [
  { path: '/login', name: 'login', component: Login, meta: { public: true } },
  { path: '/', name: 'home', component: Home },
  { path: '/modules/:id', name: 'module', component: Module, props: true },
  { path: '/modules/:id/quiz', name: 'quiz', component: Quiz, props: true },
  { path: '/dashboard', name: 'dashboard', component: Dashboard },
  { path: '/account', name: 'account', component: Account },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Redirect unauthenticated users to /login for any non-public route.
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!auth.ready) await auth.init()
  if (!to.meta.public && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isAuthenticated) return { name: 'home' }
})

export default router
