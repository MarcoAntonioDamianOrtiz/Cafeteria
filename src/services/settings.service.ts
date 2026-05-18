// src/services/settings.service.ts
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore'
import { auth } from './firebase'

export interface GeneralSettings {
  cafeteriaName: string
  address: string
  phone: string
  openTime: string
  closeTime: string
  deliveryEnabled: boolean
  deliveryFee: number
  minOrderAmount: number
}

export interface NotifSettings {
  newOrder: boolean
  orderReady: boolean
  lowStock: boolean
  dailyReport: boolean
  emailReports: boolean
  soundEnabled: boolean
}

export interface AccountSettings {
  displayName: string
}

export interface AppSettings {
  general: GeneralSettings
  notifications: NotifSettings
  account: AccountSettings
  updatedAt?: string
}

export const DEFAULT_SETTINGS: AppSettings = {
  general: {
    cafeteriaName: 'Cafetería XD',
    address: 'Av. Reforma 123, Col. Centro',
    phone: '555-0000',
    openTime: '08:00',
    closeTime: '21:00',
    deliveryEnabled: true,
    deliveryFee: 25,
    minOrderAmount: 50,
  },
  notifications: {
    newOrder: true,
    orderReady: true,
    lowStock: true,
    dailyReport: false,
    emailReports: false,
    soundEnabled: true,
  },
  account: {
    displayName: '',
  },
}

// Usamos un documento por usuario: settings/{uid}
function settingsDocRef() {
  const db = getFirestore()
  const uid = auth.currentUser?.uid
  if (!uid) throw new Error('No hay usuario autenticado')
  return doc(db, 'settings', uid)
}

export const settingsService = {
  /** Carga los ajustes del usuario desde Firestore (una sola vez) */
  async load(): Promise<AppSettings> {
    const ref = settingsDocRef()
    const snap = await getDoc(ref)
    if (!snap.exists()) return { ...DEFAULT_SETTINGS }
    // Merge con defaults para no romper si faltan campos nuevos
    const data = snap.data() as Partial<AppSettings>
    return {
      general: { ...DEFAULT_SETTINGS.general, ...data.general },
      notifications: { ...DEFAULT_SETTINGS.notifications, ...data.notifications },
      account: { ...DEFAULT_SETTINGS.account, ...data.account },
      updatedAt: data.updatedAt,
    }
  },

  /** Guarda/actualiza los ajustes del usuario en Firestore */
  async save(settings: Partial<AppSettings>): Promise<void> {
    const ref = settingsDocRef()
    await setDoc(
      ref,
      { ...settings, updatedAt: new Date().toISOString() },
      { merge: true },
    )
  },

  /**
   * Suscripción en tiempo real (útil si el admin tiene varios tabs abiertos).
   * Devuelve la función de cancelación (unsubscribe).
   */
  subscribe(callback: (settings: AppSettings) => void): Unsubscribe {
    const ref = settingsDocRef()
    return onSnapshot(ref, (snap) => {
      if (!snap.exists()) {
        callback({ ...DEFAULT_SETTINGS })
        return
      }
      const data = snap.data() as Partial<AppSettings>
      callback({
        general: { ...DEFAULT_SETTINGS.general, ...data.general },
        notifications: { ...DEFAULT_SETTINGS.notifications, ...data.notifications },
        account: { ...DEFAULT_SETTINGS.account, ...data.account },
        updatedAt: data.updatedAt,
      })
    })
  },
}