<script setup>
import { Check } from 'lucide-vue-next'
import { computed, onMounted, ref } from 'vue'
import { api } from '../lib/api'

const modules = ref([])
const progress = ref({})
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const [mods, prog] = await Promise.all([api.listModules(), api.getProgress()])
    modules.value = mods
    progress.value = Object.fromEntries(prog.map((p) => [p.module_id, p]))
  } catch (e) { error.value = e.message }
  finally { loading.value = false }
})

const completed = computed(() => modules.value.filter((m) => progress.value[m.id]?.completed).length)
const pct = computed(() => modules.value.length ? Math.round((completed.value / modules.value.length) * 100) : 0)
const avgScore = computed(() => {
  const s = Object.values(progress.value).map((p) => p.best_score).filter((x) => x != null)
  return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : null
})
</script>

<template>
  <div class="container">
    <h1>Your progress</h1>
    <p class="muted">Track how far you’ve come and where to pick back up.</p>

    <p v-if="loading" class="muted">Loading…</p>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="!loading">
      <div class="stats" style="margin:20px 0 28px">
        <div class="stat"><div class="val">{{ completed }}<span class="muted" style="font-size:18px">/{{ modules.length }}</span></div><div class="lbl">Modules completed</div></div>
        <div class="stat"><div class="val">{{ pct }}%</div><div class="lbl">Course progress</div></div>
        <div class="stat"><div class="val">{{ avgScore != null ? avgScore + '%' : '—' }}</div><div class="lbl">Average quiz score</div></div>
      </div>

      <div class="card">
        <h3 style="margin-top:0">Modules</h3>
        <div v-for="m in modules" :key="m.id" class="prow">
          <div class="prow-main">
            <RouterLink :to="{ name: 'module', params: { id: m.id } }" class="prow-title">
              {{ m.order }}. {{ m.title }}
            </RouterLink>
            <div class="bar" style="margin-top:8px">
              <span :style="{ width: (progress[m.id]?.best_score ?? (progress[m.id]?.completed ? 100 : 0)) + '%' }"></span>
            </div>
          </div>
          <div class="prow-side">
            <span v-if="progress[m.id]?.completed" class="pill ok"><Check :size="14" /> Done</span>
            <span v-else class="muted" style="font-size:13px">Not started</span>
            <span v-if="progress[m.id]?.best_score != null" style="font-weight:700">
              {{ Math.round(progress[m.id].best_score) }}%
            </span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.prow { display:flex; align-items:center; gap:20px; padding:16px 0; border-top:1px solid var(--border); }
.prow:first-of-type { border-top:0; }
.prow-main { flex:1; min-width:0; }
.prow-title { font-weight:600; text-decoration:none; color:var(--ink); }
.prow-title:hover { color:var(--brand); }
.prow-side { display:flex; align-items:center; gap:14px; flex-shrink:0; }
</style>
