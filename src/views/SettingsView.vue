<script setup lang="ts">
// src/views/SettingsView.vue
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useSettingsStore } from '@/stores/settings'

const ui = useUiStore()
const auth = useAuthStore()
const settingsStore = useSettingsStore()

const activeTab = ref<'general' | 'notifications' | 'account'>('general')

const tabs = [
  { label: 'General',        value: 'general'       as const },
  { label: 'Notificaciones', value: 'notifications' as const },
  { label: 'Mi cuenta',      value: 'account'       as const },
]

/* ─── Copia local de los ajustes (para editar sin tocar el store) ─── */
const generalForm = reactive({
  cafeteriaName:   '',
  address:         '',
  phone:           '',
  openTime:        '08:00',
  closeTime:       '21:00',
  deliveryEnabled: true,
  deliveryFee:     25,
  minOrderAmount:  50,
})

const notifForm = reactive({
  newOrder:     true,
  orderReady:   true,
  lowStock:     true,
  dailyReport:  false,
  emailReports: false,
  soundEnabled: true,
})

const accountName = ref('')
const saved = ref(false)

const notifLabels: Record<string, { title: string; desc: string }> = {
  newOrder:     { title: 'Nuevo pedido recibido',      desc: 'Alerta cuando llegue un pedido nuevo'             },
  orderReady:   { title: 'Pedido listo para entregar', desc: 'Cuando el chef marque el pedido listo'            },
  lowStock:     { title: 'Stock bajo en inventario',   desc: 'Cuando un ingrediente baje del mínimo'            },
  dailyReport:  { title: 'Reporte diario automático',  desc: 'Resumen de ventas cada día a las 10pm'            },
  emailReports: { title: 'Reportes por correo',        desc: 'Enviar reportes semanales al correo'              },
  soundEnabled: { title: 'Sonido de notificaciones',   desc: 'Reproducir sonido al recibir alertas'             },
}

/* ─── Sincroniza el formulario local cuando el store carga datos ─── */
function syncForms() {
  const g = settingsStore.general
  Object.assign(generalForm, g)

  const n = settingsStore.notifications
  Object.assign(notifForm, n)

  accountName.value = settingsStore.account.displayName
                   || auth.user?.displayName
                   || ''
}

/* ─── Lifecycle ─── */
onMounted(async () => {
  await settingsStore.init()
  syncForms()
})

// Mantener el formulario sincronizado si los ajustes cambian en otro tab
watch(() => settingsStore.settings, () => syncForms(), { deep: true })

onUnmounted(() => {
  settingsStore.dispose()
})

/* ─── Guardar ─── */
async function saveGeneral() {
  try {
    await settingsStore.saveGeneral({ ...generalForm })
    showSaved()
  } catch { /* error ya manejado en el store */ }
}

async function saveNotifications() {
  try {
    await settingsStore.saveNotifications({ ...notifForm })
    showSaved()
  } catch { /* error ya manejado en el store */ }
}

async function saveAccount() {
  try {
    await settingsStore.saveAccount(accountName.value)
    showSaved()
  } catch { /* error ya manejado en el store */ }
}

function showSaved() {
  saved.value = true
  setTimeout(() => { saved.value = false }, 2500)
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-5">

    <!-- Tabs -->
    <div class="flex bg-white border border-stone-200 rounded-xl p-1 gap-1 w-fit">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200"
        :class="activeTab === tab.value
          ? 'bg-orange-500 text-white shadow-sm'
          : 'text-stone-500 hover:text-stone-700'"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Error global del store -->
    <Transition name="fade">
      <div
        v-if="settingsStore.saveError"
        class="flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl"
      >
        <span class="text-red-500 text-xl">⚠️</span>
        <p class="text-sm text-red-600 font-medium">{{ settingsStore.saveError }}</p>
        <button class="ml-auto text-stone-400 hover:text-stone-600" @click="settingsStore.saveError = null">✕</button>
      </div>
    </Transition>

    <!-- Skeleton de carga -->
    <div v-if="settingsStore.isLoading" class="space-y-4">
      <div class="bg-white rounded-2xl border border-stone-100 p-6 animate-pulse space-y-4">
        <div class="h-4 bg-stone-100 rounded-full w-1/3"></div>
        <div class="h-10 bg-stone-100 rounded-xl"></div>
        <div class="h-10 bg-stone-100 rounded-xl"></div>
        <div class="h-10 bg-stone-100 rounded-xl"></div>
      </div>
    </div>

    <template v-else>

      <!-- ══════════════ TAB GENERAL ══════════════ -->
      <div v-if="activeTab === 'general'" class="space-y-4">

        <!-- Información de la cafetería -->
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
            <h3 class="font-bold text-stone-800">Información de la cafetería</h3>
          </div>
          <div class="px-6 py-5 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-stone-700">Nombre del negocio</label>
                <input
                  v-model="generalForm.cafeteriaName"
                  type="text"
                  class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-stone-700">Teléfono</label>
                <input
                  v-model="generalForm.phone"
                  type="tel"
                  class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                />
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-semibold text-stone-700">Dirección</label>
              <input
                v-model="generalForm.address"
                type="text"
                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
              />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-stone-700">Hora apertura</label>
                <input
                  v-model="generalForm.openTime"
                  type="time"
                  class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-stone-700">Hora cierre</label>
                <input
                  v-model="generalForm.closeTime"
                  type="time"
                  class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Delivery -->
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
            <h3 class="font-bold text-stone-800">Entrega a domicilio</h3>
          </div>
          <div class="px-6 py-5 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold text-stone-700">Habilitar delivery</p>
                <p class="text-xs text-stone-400 mt-0.5">Permitir pedidos a domicilio desde la app</p>
              </div>
              <div
                class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200"
                :class="generalForm.deliveryEnabled ? 'bg-orange-500' : 'bg-stone-300'"
                @click="generalForm.deliveryEnabled = !generalForm.deliveryEnabled"
              >
                <div
                  class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                  :class="generalForm.deliveryEnabled ? 'translate-x-5' : 'translate-x-0.5'"
                ></div>
              </div>
            </div>
            <Transition name="fade">
              <div v-if="generalForm.deliveryEnabled" class="grid grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Costo de envío ($)</label>
                  <input
                    v-model.number="generalForm.deliveryFee"
                    type="number"
                    min="0"
                    step="5"
                    class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                  />
                </div>
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Pedido mínimo ($)</label>
                  <input
                    v-model.number="generalForm.minOrderAmount"
                    type="number"
                    min="0"
                    step="10"
                    class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                  />
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <!-- Apariencia -->
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
            <h3 class="font-bold text-stone-800">Apariencia</h3>
          </div>
          <div class="px-6 py-5">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold text-stone-700">Modo oscuro</p>
                <p class="text-xs text-stone-400 mt-0.5">Cambiar tema del panel</p>
              </div>
              <div
                class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200"
                :class="ui.isDark ? 'bg-orange-500' : 'bg-stone-300'"
                @click="ui.toggleDark()"
              >
                <div
                  class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                  :class="ui.isDark ? 'translate-x-5' : 'translate-x-0.5'"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ══════════════ TAB NOTIFICACIONES ══════════════ -->
      <div v-if="activeTab === 'notifications'">
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
            <h3 class="font-bold text-stone-800">Alertas del panel</h3>
          </div>
          <div class="divide-y divide-stone-50">
            <div
              v-for="(_, key) in notifForm"
              :key="key"
              class="flex items-center justify-between px-6 py-4"
            >
              <div>
                <p class="text-sm font-semibold text-stone-700">{{ notifLabels[key]?.title }}</p>
                <p class="text-xs text-stone-400 mt-0.5">{{ notifLabels[key]?.desc }}</p>
              </div>
              <div
                class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200 shrink-0"
                :class="notifForm[key] ? 'bg-orange-500' : 'bg-stone-300'"
                @click="(notifForm[key] as boolean) = !notifForm[key]"
              >
                <div
                  class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                  :class="notifForm[key] ? 'translate-x-5' : 'translate-x-0.5'"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ══════════════ TAB MI CUENTA ══════════════ -->
      <div v-if="activeTab === 'account'" class="space-y-4">
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
            <h3 class="font-bold text-stone-800">Información personal</h3>
          </div>
          <div class="px-6 py-5 space-y-4">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-black text-xl">
                {{ accountName.charAt(0)?.toUpperCase() || auth.user?.email?.charAt(0)?.toUpperCase() || 'A' }}
              </div>
              <div>
                <p class="font-bold text-stone-800">{{ accountName || auth.user?.displayName || 'Admin' }}</p>
                <p class="text-sm text-stone-400">{{ auth.user?.email ?? '' }}</p>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-semibold text-stone-700">Nombre para mostrar</label>
              <input
                v-model="accountName"
                type="text"
                placeholder="Ej. Chef Marco"
                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
              />
              <p class="text-xs text-stone-400">Este nombre aparece en el sidebar y en el panel</p>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-semibold text-stone-700">Correo electrónico</label>
              <input
                :value="auth.user?.email ?? ''"
                type="email"
                disabled
                class="w-full px-4 py-2.5 text-sm border border-stone-100 rounded-xl bg-stone-50 text-stone-400 cursor-not-allowed"
              />
              <p class="text-xs text-stone-400">El correo se gestiona desde Firebase Authentication</p>
            </div>
          </div>
        </div>

        <!-- Guardar cuenta -->
        <div class="flex items-center justify-end gap-3">
          <Transition name="fade">
            <span v-if="saved" class="text-sm text-green-600 font-medium">✓ Cambios guardados</span>
          </Transition>
          <button
            class="px-6 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 rounded-xl transition-all shadow-sm shadow-orange-200 hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
            :disabled="settingsStore.isSaving"
            @click="saveAccount"
          >
            <span v-if="settingsStore.isSaving" class="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            {{ settingsStore.isSaving ? 'Guardando...' : 'Guardar nombre' }}
          </button>
        </div>

        <!-- Zona de peligro -->
        <div class="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-red-100 bg-red-50">
            <h3 class="font-bold text-red-700">Zona de peligro</h3>
          </div>
          <div class="px-6 py-5">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold text-stone-700">Cerrar sesión</p>
                <p class="text-xs text-stone-400 mt-0.5">Cerrar sesión en este dispositivo</p>
              </div>
              <button
                class="px-4 py-2 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-xl transition-colors"
                @click="auth.logout()"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </div>

    </template>

    <!-- Botón guardar global (General y Notificaciones) -->
    <div v-if="activeTab !== 'account' && !settingsStore.isLoading" class="flex items-center justify-end gap-3">
      <Transition name="fade">
        <span v-if="saved" class="text-sm text-green-600 font-medium flex items-center gap-1">
          <span>✓</span> Guardado en Firestore
        </span>
      </Transition>
      <button
        class="px-6 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 rounded-xl transition-all shadow-sm shadow-orange-200 hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
        :disabled="settingsStore.isSaving"
        @click="activeTab === 'general' ? saveGeneral() : saveNotifications()"
      >
        <span
          v-if="settingsStore.isSaving"
          class="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"
        ></span>
        {{ settingsStore.isSaving ? 'Guardando...' : 'Guardar cambios' }}
      </button>
    </div>

  </div>
</template>