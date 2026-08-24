import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

// Centralized auth store. The access token itself is managed and persisted by
// supabase-js (localStorage, auto-refresh); this store mirrors the session so
// the app can react to sign-in / sign-out.
export const useAuthStore = defineStore('auth', () => {
  const session = ref(null)
  const ready = ref(false)

  const user = computed(() => session.value?.user ?? null)
  const isAuthenticated = computed(() => !!session.value)

  async function init() {
    const { data } = await supabase.auth.getSession()
    session.value = data.session
    ready.value = true
    supabase.auth.onAuthStateChange((_event, newSession) => {
      session.value = newSession
    })
  }

  async function signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    return data // data.session is present when email confirmation is disabled
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  return { session, user, ready, isAuthenticated, init, signIn, signUp, signOut }
})
