<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../lib/api'
import { ArrowLeft, ArrowRight, Check, X, Sparkles } from 'lucide-vue-next'

const props = defineProps({ id: { type: [String, Number], required: true } })

const module = ref(null)
const answers = ref({})       // questionId -> value / text
const resultMap = ref({})     // questionId -> { score, feedback, correct }
const overall = ref(null)     // average score after submit
const submitted = ref(false)
const submitting = ref(false)
const showConfirm = ref(false)
const loading = ref(true)
const error = ref('')

const TF_OPTIONS = [
  { label: 'True', value: 'true' },
  { label: 'False', value: 'false' },
]

onMounted(async () => {
  try { module.value = await api.getModule(props.id) }
  catch (e) { error.value = e.message }
  finally { loading.value = false }
})

const questions = computed(() => module.value?.questions || [])
const total = computed(() => questions.value.length)
const answeredCount = computed(
  () => questions.value.filter((q) => (answers.value[q.id] || '').trim()).length,
)
const allAnswered = computed(() => answeredCount.value === total.value)

function select(q, value) {
  if (submitted.value) return
  answers.value[q.id] = value
}

function tone(r) {
  if (r.correct === true) return 'ok'
  if (r.correct === false) return 'bad'
  if (r.score >= 75) return 'ok'
  if (r.score >= 50) return 'warn'
  return 'bad'
}

async function confirmSubmit() {
  submitting.value = true
  error.value = ''
  try {
    const payload = questions.value.map((q) => ({
      question_id: q.id,
      answer: (answers.value[q.id] || '').trim(),
    }))
    const res = await api.submitQuiz(Number(props.id), payload)
    resultMap.value = Object.fromEntries(res.results.map((r) => [r.question_id, r]))
    overall.value = res.score
    submitted.value = true
    showConfirm.value = false
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (e) {
    error.value = e.message
    showConfirm.value = false
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="container-sm">
    <p v-if="loading" class="muted">Loading…</p>
    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="module">
      <RouterLink :to="{ name: 'module', params: { id: module.id } }" class="breadcrumb"
        style="display:inline-flex;align-items:center;gap:4px">
        <ArrowLeft :size="15" /> Back to module
      </RouterLink>
      <h1 style="margin-top:12px">{{ module.title }} — Test</h1>

      <!-- Overall score after submit -->
      <div v-if="submitted" class="scorecard" :class="overall >= 60 ? 'ok' : 'warn'">
        <div class="big">{{ Math.round(overall) }}%</div>
        <div>
          <strong>Test submitted</strong>
          <p class="muted" style="margin:2px 0 0">Your answers are graded below.</p>
        </div>
        <RouterLink to="/dashboard" class="btn" style="margin-left:auto">
          Dashboard <ArrowRight :size="16" />
        </RouterLink>
      </div>
      <p v-else class="muted">
        Answer every question, then submit the whole test at the bottom.
        <strong>{{ answeredCount }}/{{ total }}</strong> answered.
      </p>

      <!-- Questions -->
      <div v-for="(q, i) in questions" :key="q.id" class="card">
        <div class="qhead">
          <span class="pill">Question {{ i + 1 }}</span>
          <span class="qtype">
            <Sparkles v-if="q.type === 'scenario'" :size="13" /> {{
              q.type === 'scenario' ? 'AI-graded' : q.type === 'mc' ? 'Multiple choice' : 'True / False'
            }}
          </span>
        </div>

        <p v-if="q.scenario" class="reading" style="margin:12px 0 6px">{{ q.scenario }}</p>
        <p style="font-weight:600; margin:10px 0 14px">{{ q.prompt }}</p>

        <div v-if="q.type === 'tf' || q.type === 'mc'" class="options">
          <button v-for="opt in (q.type === 'tf' ? TF_OPTIONS : q.options.map(o => ({ label: o, value: o })))"
            :key="opt.value" type="button" class="option"
            :class="{
              selected: answers[q.id] === opt.value,
              correct: submitted && answers[q.id] === opt.value && resultMap[q.id]?.correct,
              wrong: submitted && answers[q.id] === opt.value && resultMap[q.id]?.correct === false,
            }"
            :disabled="submitted" @click="select(q, opt.value)">
            <span class="dot"></span>{{ opt.label }}
          </button>
        </div>

        <textarea v-else v-model="answers[q.id]" rows="5"
          placeholder="Explain how you'd handle this and why…" :disabled="submitted"></textarea>

        <div v-if="submitted && resultMap[q.id]" class="result" :class="tone(resultMap[q.id])">
          <div class="result-head">
            <Check v-if="resultMap[q.id].correct === true" :size="16" />
            <X v-else-if="resultMap[q.id].correct === false" :size="16" />
            <strong v-if="q.type === 'scenario'">{{ Math.round(resultMap[q.id].score) }} / 100</strong>
            <strong v-else>{{ resultMap[q.id].correct ? 'Correct' : 'Not quite' }}</strong>
          </div>
          <p style="margin:6px 0 0">{{ resultMap[q.id].feedback }}</p>
        </div>
      </div>

      <!-- Single submit button -->
      <div v-if="!submitted" class="submitbar">
        <span class="muted">{{ answeredCount }}/{{ total }} answered</span>
        <button class="btn" :disabled="answeredCount === 0" @click="showConfirm = true">
          Submit test <ArrowRight :size="16" />
        </button>
      </div>
    </template>

    <!-- Confirmation dialog -->
    <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
      <div class="modal">
        <h3 style="margin:0 0 8px">Submit your test?</h3>
        <p class="soft" style="margin:0 0 4px">
          You've answered <strong>{{ answeredCount }} of {{ total }}</strong> questions.
        </p>
        <p v-if="!allAnswered" class="error" style="margin:0 0 12px">
          Unanswered questions will be marked incorrect.
        </p>
        <p v-else class="muted" style="margin:0 0 12px">You can't change answers after submitting.</p>
        <div style="display:flex; gap:10px; justify-content:flex-end">
          <button class="btn btn-danger" :disabled="submitting" @click="showConfirm = false">Cancel</button>
          <button class="btn" :disabled="submitting" @click="confirmSubmit">
            {{ submitting ? 'Grading…' : 'Yes, submit' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scorecard { display:flex; align-items:center; gap:18px; padding:20px 24px; border-radius:16px;
  margin:16px 0 20px; }
.scorecard.ok { background:var(--ok-tint); }
.scorecard.warn { background:#fdf3e2; }
.scorecard .big { font-size:40px; font-weight:800; letter-spacing:-.02em; }
.qhead { display:flex; align-items:center; justify-content:space-between; }
.qtype { display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; color:var(--muted); }
.options { display:flex; flex-direction:column; gap:10px; }
.option { display:flex; align-items:center; gap:12px; width:100%; text-align:left;
  background:#fff; color:var(--ink); border:1px solid var(--border); border-radius:10px;
  padding:13px 16px; font:inherit; font-size:15px; cursor:pointer; box-shadow:none;
  transition:border-color .12s, background .12s; }
.option:hover:not(:disabled) { border-color:var(--brand); background:var(--brand-tint); }
.option .dot { width:16px; height:16px; border-radius:50%; border:2px solid var(--border); flex-shrink:0; }
.option.selected { border-color:var(--brand); background:var(--brand-tint); }
.option.selected .dot { border-color:var(--brand); background:var(--brand); box-shadow:inset 0 0 0 3px #fff; }
.option.correct { border-color:var(--ok); background:var(--ok-tint); }
.option.correct .dot { border-color:var(--ok); background:var(--ok); box-shadow:inset 0 0 0 3px #fff; }
.option.wrong { border-color:var(--bad); background:#fdeceb; }
.option.wrong .dot { border-color:var(--bad); background:var(--bad); box-shadow:inset 0 0 0 3px #fff; }
.option:disabled { cursor:default; }
.result { margin-top:16px; border-radius:10px; padding:12px 16px; }
.result.ok { background:var(--ok-tint); color:#0f7a52; }
.result.warn { background:#fdf3e2; color:#96631a; }
.result.bad { background:#fdeceb; color:#a3271e; }
.result-head { display:flex; align-items:center; gap:6px; }
.submitbar { display:flex; align-items:center; justify-content:space-between; margin-top:20px;
  padding:16px 20px; background:#fff; border:1px solid var(--border); border-radius:14px; }
.modal-overlay { position:fixed; inset:0; z-index:50; background:rgba(20,24,31,.45);
  display:grid; place-items:center; padding:20px; }
.modal { background:#fff; border-radius:16px; padding:24px; width:100%; max-width:400px;
  box-shadow:0 20px 50px rgba(0,0,0,.25); }
</style>
