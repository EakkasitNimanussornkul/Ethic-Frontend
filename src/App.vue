<script setup>
import { ShieldCheck, LogOut } from 'lucide-vue-next'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { initials } from './lib/ui'

const auth = useAuthStore()
const router = useRouter()

async function logout() {
  await auth.signOut()
  router.push({ name: 'login' })
}
</script>

<template>
  <header v-if="auth.user" class="nav">
    <RouterLink to="/" class="brand">
      <span class="logo"><ShieldCheck :size="18" /></span>
      PrivacyLens
    </RouterLink>

    <nav class="links">
      <RouterLink to="/">Modules</RouterLink>
      <RouterLink to="/dashboard">Dashboard</RouterLink>
    </nav>

    <span class="spacer"></span>

    <div class="user">
      <span class="email">{{ auth.user.email }}</span>
      <RouterLink to="/account" class="avatar" :title="auth.user.email">
        {{ initials(auth.user.email) }}
      </RouterLink>
      <button class="btn-ghost" style="padding:8px 14px; box-shadow:none" @click="logout">
        <LogOut :size="16" /> Sign out
      </button>
    </div>
  </header>

  <RouterView />
</template>
