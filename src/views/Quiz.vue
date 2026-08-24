<script setup>
import { ArrowLeft, ArrowRight, PartyPopper } from 'lucide-vue-next'
import { computed, onMounted, ref } from 'vue'
import { api } from '../lib/api'

const props = defineProps({ id: { type: [String, Number], required: true } })

const module = ref(null)
const answers = ref({})
const results = ref({})
const grading = ref({})
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try { module.value = await api.getModule(props.id) }
  catch (e) { error.value = e.message }
  finally { loading.value = false }
})

const answered = computed(() => Object.keys(results.value).length)
const total = computed(() => module.value?.questions.length || 0)

function tone(score) {
  if (score >= 75) return 'ok'
  if (score >= 50) return 'warn'
  return 'bad'
}

async function grade(q) {
  const answer = (answers.value[q.id] || '').trim()
  if (!answer) return
  grading.value[q.id] = true; error.value = ''
  try {
    const result = await api.gradeQuiz(q.id, answer)
    results.value[q.id] = result
    await api.saveProgress(Number(props.id), { completed: true, score: result.score })
  } catch (e) { error.value = e.message }
  finally { grading.value[q.id] = false }
}
</script>

<template>
  <div class="container-sm">
    <p v-if="loading" class="muted">Loading…</p>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="module">
      <RouterLink :to="{ name: 'module', params: { id: module.id } }" class="breadcrumb" style="display:inline-flex;align-items:center;gap:4px">
        <ArrowLeft :size="15" /> Back to module
      </RouterLink>
      <h1 style="margin-top:12px">{{ module.title }} — Quiz</h1>
      <p class="muted">Answer in your own words. Each response is graded on your reasoning.
        <strong v-if="total">{{ answered }}/{{ total }} answered</strong>
      </p>

      <div v-for="(q, i) in module.questions" :key="q.id" class="card" style="margin-top:16px">
        <span class="pill">Question {{ i + 1 }}</span>
        <p class="reading" style="margin:12px 0 6px">{{ q.scenario }}</p>
        <p style="font-weight:600; margin:0 0 12px">{{ q.prompt }}</p>

        <textarea v-model="answers[q.id]" rows="5"
          placeholder="Explain how you'd handle this and why…"
          :disabled="!!results[q.id]"></textarea>

        <button class="btn" style="margin-top:12px"
          :disabled="grading[q.id] || !!results[q.id] || !(answers[q.id] || '').trim()"
          @click="grade(q)">
          {{ grading[q.id] ? 'Grading…' : (results[q.id] ? 'Submitted' : 'Submit answer') }}
        </button>

        <div v-if="results[q.id]" style="margin-top:16px">
          <div class="score-ring">
            <span class="n" :style="{ color: `var(--${tone(results[q.id].score) === 'ok' ? 'ok' : tone(results[q.id].score) === 'warn' ? 'warn' : 'bad'})` }">
              {{ Math.round(results[q.id].score) }}
            </span>
            <span class="muted">/ 100</span>
          </div>
          <p class="feedback" style="margin-top:10px">{{ results[q.id].feedback }}</p>
        </div>
      </div>

      <div v-if="total && answered === total" class="card"
        style="margin-top:16px; text-align:center; background:var(--ok-tint); border-color:transparent">
        <p style="margin:0; font-weight:600; color:var(--ok); display:flex; align-items:center; justify-content:center; gap:8px"><PartyPopper :size="18" /> Quiz complete!</p>
        <RouterLink to="/dashboard" class="btn" style="margin-top:12px">See your progress <ArrowRight :size="16" /></RouterLink>
      </div>
    </template>
  </div>
</template>
