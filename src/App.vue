<script setup>
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { initials } from './lib/ui'
import { LogOut, UserRound, ShieldCheck } from 'lucide-vue-next'

const auth = useAuthStore()
const router = useRouter()
const menuOpen = ref(false)

async function logout() {
  menuOpen.value = false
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

    <div class="usermenu">
      <button class="avatar-btn" :title="auth.user.email" @click="menuOpen = !menuOpen">
        <span class="avatar">{{ initials(auth.user.email) }}</span>
      </button>

      <div v-if="menuOpen" class="menu-overlay" @click="menuOpen = false"></div>
      <div v-if="menuOpen" class="menu">
        <div class="menu-head">
          <span class="avatar">{{ initials(auth.user.email) }}</span>
          <span class="menu-email">{{ auth.user.email }}</span>
        </div>
        <RouterLink to="/account" class="menu-item" @click="menuOpen = false">
          <UserRound :size="16" /> Account
        </RouterLink>
        <button class="menu-item danger" @click="logout">
          <LogOut :size="16" /> Sign out
        </button>
      </div>
    </div>
  </header>

  <RouterView />
</template>

<style scoped>
.usermenu { position: relative; }
.avatar-btn { background:none; border:0; padding:0; cursor:pointer; box-shadow:none; border-radius:50%;
  transition: box-shadow .15s; }
.avatar-btn:hover { box-shadow: 0 0 0 4px var(--brand-tint); }
.menu-overlay { position: fixed; inset:0; z-index:30; }
.menu { position:absolute; right:0; top:48px; z-index:31; width:250px; background:#fff;
  border:1px solid var(--border); border-radius:14px; box-shadow: var(--shadow); padding:8px; }
.menu-head { display:flex; align-items:center; gap:10px; padding:8px 8px 12px;
  border-bottom:1px solid var(--border); margin-bottom:6px; }
.menu-email { font-size:13px; color:var(--ink-soft); overflow:hidden; text-overflow:ellipsis;
  white-space:nowrap; }
.menu-item { display:flex; align-items:center; gap:10px; width:100%; text-align:left;
  padding:10px; border-radius:9px; text-decoration:none; color:var(--ink); background:none;
  border:0; font:inherit; font-size:14px; font-weight:500; cursor:pointer; box-shadow:none; }
.menu-item:hover { background: var(--brand-tint); color:var(--brand); }
.menu-item.danger { color:var(--bad); }
.menu-item.danger:hover { background:#fdeceb; color:var(--bad); }
</style>
