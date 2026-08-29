<script setup>
import { ShieldCheck } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { initials } from '../lib/ui'

const router = useRouter()
const auth = useAuthStore()
async function logout() { await auth.signOut(); router.push({ name: 'login' }) }
</script>

<template>
  <div class="container-sm">
    <h1>Account</h1>

    <div class="card" style="display:flex; align-items:center; gap:18px">
      <div class="avatar" style="width:56px; height:56px; font-size:20px">
        {{ initials(auth.user?.email) }}
      </div>
      <div>
        <div style="font-weight:700; font-size:17px">{{ auth.user?.email }}</div>
        <div class="muted" style="font-size:14px">PrivacyLens learner</div>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-top:0; display:flex; align-items:center; gap:8px"><ShieldCheck :size="18" /> Your data &amp; privacy</h3>
      <p class="soft">
        PrivacyLens practices what it teaches. We store only what’s needed to track your
        learning: your account email, which modules you’ve completed, and your quiz scores
        and answers. We never sell or share your data.
      </p>
      <p class="soft">
        To delete your account and all associated progress, contact the course administrator.
        In production this would be a self-service “Delete my account” button that removes
        your rows from every table.
      </p>
    </div>

    <button class="btn btn-ghost" @click="logout">Sign out</button>
  </div>
</template>
