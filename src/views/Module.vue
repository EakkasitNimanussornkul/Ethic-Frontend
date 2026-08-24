<script setup>
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb, Check } from 'lucide-vue-next'
import { onMounted, ref } from 'vue'
import { api } from '../lib/api'
import { coverGradient } from '../lib/ui'

const props = defineProps({ id: { type: [String, Number], required: true } })

const module = ref(null)
const loading = ref(true)
const error = ref('')
const saving = ref(false)
const saved = ref(false)

onMounted(async () => {
  try { module.value = await api.getModule(props.id) }
  catch (e) { error.value = e.message }
  finally { loading.value = false }
})

async function markRead() {
  saving.value = true
  try { await api.saveProgress(Number(props.id), { completed: true }); saved.value = true }
  finally { saving.value = false }
}
</script>

<template>
  <div class="container-sm">
    <p v-if="loading" class="muted">Loading…</p>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="module">
      <RouterLink to="/" class="breadcrumb"><ArrowLeft :size="15" /> All modules</RouterLink>

      <div class="lesson-head" :style="{ background: coverGradient(module.order) }">
        <p class="eyebrow" style="color:rgba(255,255,255,.85)">Module {{ module.order }}</p>
        <h1>{{ module.title }}</h1>
      </div>

      <div class="card">
        <h3 class="sec"><BookOpen :size="18" /> Reading</h3>
        <p class="reading">{{ module.content }}</p>
      </div>

      <div class="card">
        <h3 class="sec"><Lightbulb :size="18" /> Case study</h3>
        <p class="reading">{{ module.case_study }}</p>
      </div>

      <div class="actionbar">
        <RouterLink v-if="module.questions.length"
          class="btn" :to="{ name: 'quiz', params: { id: module.id } }">
          Take the quiz <ArrowRight :size="16" />
        </RouterLink>
        <button class="btn-ghost" :disabled="saving || saved" @click="markRead">
          <Check v-if="saved" :size="16" /> {{ saved ? 'Marked as read' : 'Mark as read' }}
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.lesson-head { color:#fff; border-radius: 20px; padding: 30px 30px; margin: 14px 0 22px;
  box-shadow: 0 12px 30px rgba(90,63,240,.22); }
.lesson-head h1 { color:#fff; margin: 6px 0 0; }
.actionbar { display:flex; gap:12px; align-items:center; margin-top: 22px; flex-wrap: wrap; }
.sec { display:flex; align-items:center; gap:8px; }
.breadcrumb { display:inline-flex; align-items:center; gap:4px; }
</style>
