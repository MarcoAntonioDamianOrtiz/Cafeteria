// src/stores/settings.ts
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { settingsService, DEFAULT_SETTINGS } from '@/services/settings.service'
import type { AppSettings, GeneralSettings, NotifSettings } from '@/services/settings.service'
import type { Unsubscribe } from 'firebase/firestore'

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<AppSettings>({ ...DEFAULT_SETTINGS })
  const isLoading = ref(false)
  const isSaving = ref(false)
  const saveError = ref<string | null>(null)
  const lastSaved = ref<string | null>(null)
  let unsubscribe: Unsubscribe | null = null

  // Accesos directos
  const general = computed(() => settings.value.general)
  const notifications = computed(() => settings.value.notifications)
  const account = computed(() => settings.value.account)

  /** Carga inicial + suscripción en tiempo real */
  async function init() {
    isLoading.value = true
    try {
      const loaded = await settingsService.load()
      settings.value = loaded
      lastSaved.value = loaded.updatedAt ?? null

      // Suscripción en tiempo real para multi-tab
      unsubscribe = settingsService.subscribe((fresh) => {
        settings.value = fresh
        lastSaved.value = fresh.updatedAt ?? null
      })
    } catch (err) {
      console.warn('[settings] No se pudieron cargar los ajustes:', err)
      settings.value = { ...DEFAULT_SETTINGS }
    } finally {
      isLoading.value = false
    }
  }

  /** Cancela la suscripción en tiempo real (llamar en onUnmounted si es necesario) */
  function dispose() {
    unsubscribe?.()
  }

  /** Guarda los ajustes generales */
  async function saveGeneral(data: GeneralSettings) {
    isSaving.value = true
    saveError.value = null
    try {
      settings.value.general = { ...data }
      await settingsService.save({ general: data })
      lastSaved.value = new Date().toISOString()
    } catch (err) {
      saveError.value = 'No se pudieron guardar los ajustes. Intenta de nuevo.'
      console.error('[settings] Error al guardar general:', err)
      throw err
    } finally {
      isSaving.value = false
    }
  }

  /** Guarda las preferencias de notificaciones */
  async function saveNotifications(data: NotifSettings) {
    isSaving.value = true
    saveError.value = null
    try {
      settings.value.notifications = { ...data }
      await settingsService.save({ notifications: data })
      lastSaved.value = new Date().toISOString()
    } catch (err) {
      saveError.value = 'No se pudieron guardar las notificaciones.'
      console.error('[settings] Error al guardar notificaciones:', err)
      throw err
    } finally {
      isSaving.value = false
    }
  }

  /** Guarda el nombre del usuario en Firestore (no cambia Firebase Auth) */
  async function saveAccount(displayName: string) {
    isSaving.value = true
    saveError.value = null
    try {
      settings.value.account.displayName = displayName
      await settingsService.save({ account: { displayName } })
      lastSaved.value = new Date().toISOString()
    } catch (err) {
      saveError.value = 'No se pudo guardar el perfil.'
      console.error('[settings] Error al guardar cuenta:', err)
      throw err
    } finally {
      isSaving.value = false
    }
  }

  return {
    settings,
    isLoading,
    isSaving,
    saveError,
    lastSaved,
    general,
    notifications,
    account,
    init,
    dispose,
    saveGeneral,
    saveNotifications,
    saveAccount,
  }
})