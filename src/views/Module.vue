<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../lib/api'
import { coverGradient } from '../lib/ui'
import { ArrowLeft, ArrowRight, BookMarked } from 'lucide-vue-next'

const props = defineProps({ id: { type: [String, Number], required: true } })
const router = useRouter()

const module = ref(null)
const loading = ref(true)
const error = ref('')
const step = ref(0) // which section page we're on

onMounted(async () => {
  try { module.value = await api.getModule(props.id) }
  catch (e) { error.value = e.message }
  finally { loading.value = false }
})

const sections = computed(() => module.value?.sections || [])
const current = computed(() => sections.value[step.value])
const isLast = computed(() => step.value === sections.value.length - 1)

function next() {
  if (isLast.value) {
    router.push({ name: 'quiz', params: { id: module.value.id } })
  } else {
    step.value++
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
function back() {
  if (step.value > 0) { step.value--; window.scrollTo({ top: 0, behavior: 'smooth' }) }
}
</script>

<template>
  <div class="container-sm">
    <p v-if="loading" class="muted">Loading…</p>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="module">
      <RouterLink to="/" class="breadcrumb" style="display:inline-flex;align-items:center;gap:4px">
        <ArrowLeft :size="15" /> All modules
      </RouterLink>

      <div class="lesson-head" :style="{ background: coverGradient(module.order) }">
        <p class="eyebrow" style="color:rgba(255,255,255,.85)">Module {{ module.order }}</p>
        <h1>{{ module.title }}</h1>
      </div>

      <!-- Step progress -->
      <div class="steps">
        <div v-for="(s, i) in sections" :key="i" class="step-dot"
          :class="{ active: i === step, done: i < step }" @click="step = i"></div>
        <span class="muted" style="margin-left:auto; font-size:13px">
          Section {{ step + 1 }} of {{ sections.length }}
        </span>
      </div>

      <!-- Current section (one page at a time) -->
      <div class="card" v-if="current">
        <p class="eyebrow">Section {{ step + 1 }}</p>
        <h2 style="margin:6px 0 14px">{{ current.heading }}</h2>
        <p class="reading">{{ current.body }}</p>
      </div>

      <!-- Sources (shown on the last page) -->
      <div class="card sources" v-if="isLast && module.references && module.references.length">
        <h3 class="sources-title"><BookMarked :size="18" /> Sources for this module</h3>
        <ol>
          <li v-for="(r, i) in module.references" :key="i">
            <a v-if="r.url" :href="r.url" target="_blank" rel="noopener noreferrer">{{ r.citation }}</a>
            <span v-else>{{ r.citation }}</span>
          </li>
        </ol>
      </div>

      <!-- Nav -->
      <div class="pager">
        <button class="btn btn-ghost" :style="{ visibility: step === 0 ? 'hidden' : 'visible' }" @click="back">
          <ArrowLeft :size="16" /> Back
        </button>
        <button class="btn" @click="next">
          {{ isLast ? 'Go to the test' : 'Next section' }} <ArrowRight :size="16" />
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.lesson-head { color:#fff; border-radius: 20px; padding: 32px 30px; margin: 14px 0 20px;
  box-shadow: 0 12px 30px rgba(90,63,240,.22); }
.lesson-head h1 { color:#fff; margin: 6px 0 0; }
.steps { display:flex; align-items:center; gap:8px; margin-bottom:16px; }
.step-dot { width:34px; height:6px; border-radius:999px; background:#e1e4f0; cursor:pointer;
  transition: background .2s; }
.step-dot.active { background: var(--brand); }
.step-dot.done { background: var(--brand-2); }
.card .reading { font-size:16.5px; }
.pager { display:flex; justify-content:space-between; align-items:center; margin-top:20px; gap:12px; }
.sources-title { display:flex; align-items:center; gap:8px; margin:0 0 10px; }
.sources ol { margin:0; padding-left:20px; display:flex; flex-direction:column; gap:8px; }
.sources li { font-size:14px; color:var(--ink-soft); line-height:1.5; }
.sources a { color:var(--brand); text-decoration:none; }
.sources a:hover { text-decoration:underline; }
</style>
