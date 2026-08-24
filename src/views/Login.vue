<script setup>
import { ShieldCheck, Check } from 'lucide-vue-next'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const mode = ref('signin')
const email = ref('')
const password = ref('')
const error = ref('')
const notice = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''; notice.value = ''; loading.value = true
  try {
    if (mode.value === 'signin') {
      await auth.signIn(email.value, password.value)
      router.push(route.query.redirect || '/')
    } else {
      const data = await auth.signUp(email.value, password.value)
      if (data.session) {
        // Email confirmation is off: the user is already signed in.
        router.push(route.query.redirect || '/')
      } else {
        notice.value = 'Account created — check your email to confirm, then sign in.'
        mode.value = 'signin'
      }
    }
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth">
    <!-- Brand panel -->
    <aside class="auth-brand">
      <div class="brand-mark"><span class="logo"><ShieldCheck :size="20" /></span> PrivacyLens</div>
      <h1>Learn to build software that respects privacy.</h1>
      <p>Short modules, real-world case studies, and scenario quizzes graded with
         instant feedback — practice the calls you’ll make on the job.</p>
      <ul class="checks">
        <li><Check :size="18" /> Bite-sized, self-paced modules</li>
        <li><Check :size="18" /> Judgment-based quizzes, not memorization</li>
        <li><Check :size="18" /> Track your progress as you go</li>
      </ul>
    </aside>

    <!-- Form panel -->
    <main class="auth-form">
      <div class="auth-card">
        <h2>{{ mode === 'signin' ? 'Welcome back' : 'Create your account' }}</h2>
        <p class="muted" style="margin-top:4px">
          {{ mode === 'signin' ? 'Sign in to continue learning.' : 'Start learning in under a minute.' }}
        </p>

        <form @submit.prevent="submit">
          <label>Email</label>
          <input v-model="email" type="email" required autocomplete="email" placeholder="you@example.com" />
          <label>Password</label>
          <input v-model="password" type="password" required minlength="6"
            autocomplete="current-password" placeholder="At least 6 characters" />

          <p v-if="error" class="error" style="margin-top:12px">{{ error }}</p>
          <p v-if="notice" class="soft" style="margin-top:12px">{{ notice }}</p>

          <button class="btn btn-block" type="submit" :disabled="loading" style="margin-top:18px">
            {{ loading ? 'Please wait…' : (mode === 'signin' ? 'Sign in' : 'Create account') }}
          </button>
        </form>

        <p class="muted" style="margin-top:18px; text-align:center">
          {{ mode === 'signin' ? "New to PrivacyLens?" : 'Already have an account?' }}
          <button class="link" @click="mode = mode === 'signin' ? 'signup' : 'signin'">
            {{ mode === 'signin' ? 'Create an account' : 'Sign in' }}
          </button>
        </p>
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth { min-height: 100vh; display: grid; grid-template-columns: 1.05fr 1fr; }
.auth-brand {
  background: linear-gradient(150deg, #5a3ff0, #7c5cff 55%, #9b7bff);
  color: #fff; padding: 56px 52px; display: flex; flex-direction: column; justify-content: center;
}
.auth-brand .brand-mark { font-weight: 800; font-size: 20px; display:flex; align-items:center; gap:10px; }
.auth-brand .brand-mark .logo { width:34px; height:34px; border-radius:9px; background:rgba(255,255,255,.18);
  display:grid; place-items:center; }
.auth-brand h1 { color:#fff; font-size: 34px; margin: 28px 0 14px; max-width: 460px; }
.auth-brand p { color: rgba(255,255,255,.9); max-width: 440px; font-size: 16px; }
.checks { list-style:none; padding:0; margin: 28px 0 0; display:flex; flex-direction:column; gap:12px;
  color:#fff; font-weight:500; }
.checks li { display:flex; align-items:center; gap:9px; }
.auth-form { display: grid; place-items: center; padding: 40px 24px; }
.auth-card { width: 100%; max-width: 400px; }
.auth-card h2 { font-size: 24px; margin: 0; }
@media (max-width: 860px) {
  .auth { grid-template-columns: 1fr; }
  .auth-brand { display: none; }
}
</style>
