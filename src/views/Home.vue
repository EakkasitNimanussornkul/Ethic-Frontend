<script setup>
import { Check, ArrowRight } from 'lucide-vue-next'
import { computed, onMounted, ref } from 'vue'
import { api } from '../lib/api'
import { useAuthStore } from '../stores/auth'
import { coverGradient, initials } from '../lib/ui'

const modules = ref([])
const progress = ref({})
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const [mods, prog] = await Promise.all([api.listModules(), api.getProgress()])
    modules.value = mods
    progress.value = Object.fromEntries(prog.map((p) => [p.module_id, p]))
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})

const done = computed(() => modules.value.filter((m) => progress.value[m.id]?.completed).length)
const pct = computed(() => modules.value.length ? Math.round((done.value / modules.value.length) * 100) : 0)
const auth = useAuthStore()
const firstName = computed(() => (auth.user?.email || '').split('@')[0])
</script>

<template>
  <div class="container">
    <section class="hero">
      <p class="eyebrow" style="color:rgba(255,255,255,.85)">Your learning path</p>
      <h1>Hi {{ firstName }}, ready to keep going?</h1>
      <p>{{ done }} of {{ modules.length }} modules complete — {{ pct }}% of the course.</p>
      <div class="bar" style="max-width:360px; margin-top:16px; background:rgba(255,255,255,.25)">
        <span :style="{ width: pct + '%', background: '#fff' }"></span>
      </div>
    </section>

    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px">
      <h2 style="margin:0">Course modules</h2>
      <RouterLink to="/dashboard" class="breadcrumb" style="display:inline-flex;align-items:center;gap:4px">View progress <ArrowRight :size="15" /></RouterLink>
    </div>

    <p v-if="loading" class="muted">Loading modules…</p>
    <p v-if="error" class="error">{{ error }}</p>

    <div class="grid" v-if="!loading">
      <RouterLink
        v-for="m in modules" :key="m.id"
        class="course" :to="{ name: 'module', params: { id: m.id } }">
        <div class="cover" :style="{ background: coverGradient(m.order) }">
          <span class="num">{{ String(m.order).padStart(2, '0') }}</span>
        </div>
        <div class="body">
          <h3>{{ m.title }}</h3>
          <p v-if="m.summary" class="muted" style="margin:0; font-size:14px">{{ m.summary }}</p>
          <div class="foot">
            <span v-if="progress[m.id]?.completed" class="pill ok"><Check :size="14" /> Completed</span>
            <span v-else-if="progress[m.id]?.best_score != null" class="pill">In progress</span>
            <span v-else class="muted">Not started</span>
            <span v-if="progress[m.id]?.best_score != null">
              {{ Math.round(progress[m.id].best_score) }}%
            </span>
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
