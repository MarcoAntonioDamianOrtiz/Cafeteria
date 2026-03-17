<script setup lang="ts">
import { ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

const ui = useUiStore()
const auth = useAuthStore()

const activeTab = ref<'general' | 'notifications' | 'account'>('general')

const tabs = [
    { label: 'General', value: 'general' as const },
    { label: 'Notificaciones', value: 'notifications' as const },
    { label: 'Mi cuenta', value: 'account' as const },
]

// Configuración general
const generalSettings = ref({
    cafeteriaName: 'Cafetería XD',
    address: 'Av. Reforma 123, Col. Centro',
    phone: '555-0000',
    openTime: '08:00',
    closeTime: '21:00',
    currency: 'MXN',
    deliveryEnabled: true,
    deliveryFee: 25.00,
    minOrderAmount: 50.00,
})

// Notificaciones
const notifSettings = ref({
    newOrder: true,
    orderReady: true,
    lowStock: true,
    dailyReport: false,
    emailReports: false,
    soundEnabled: true,
})

// Cuenta
const accountForm = ref({
    name: auth.user?.displayName ?? '',
    email: auth.user?.email ?? '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
})

const saved = ref(false)

function saveSettings() {
    // Cuando tengas backend: llamar al API para guardar
    saved.value = true
    setTimeout(() => { saved.value = false }, 2500)
}
</script>

<template>
    <div class="max-w-2xl mx-auto space-y-5">

        <!-- Tabs -->
        <div class="flex bg-white border border-stone-200 rounded-xl p-1 gap-1 w-fit">
            <button v-for="tab in tabs" :key="tab.value"
                class="px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200" :class="activeTab === tab.value
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-700'" @click="activeTab = tab.value">
                {{ tab.label }}
            </button>
        </div>

        <!-- Tab General -->
        <div v-if="activeTab === 'general'" class="space-y-4">

            <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
                <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
                    <h3 class="font-bold text-stone-800">Información de la cafetería</h3>
                </div>
                <div class="px-6 py-5 space-y-4">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="space-y-1.5">
                            <label class="text-sm font-semibold text-stone-700">Nombre del negocio</label>
                            <input v-model="generalSettings.cafeteriaName" type="text"
                                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                        </div>
                        <div class="space-y-1.5">
                            <label class="text-sm font-semibold text-stone-700">Teléfono</label>
                            <input v-model="generalSettings.phone" type="tel"
                                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                        </div>
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-sm font-semibold text-stone-700">Dirección</label>
                        <input v-model="generalSettings.address" type="text"
                            class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-1.5">
                            <label class="text-sm font-semibold text-stone-700">Hora apertura</label>
                            <input v-model="generalSettings.openTime" type="time"
                                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                        </div>
                        <div class="space-y-1.5">
                            <label class="text-sm font-semibold text-stone-700">Hora cierre</label>
                            <input v-model="generalSettings.closeTime" type="time"
                                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                        </div>
                    </div>
                </div>
            </div>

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
                        <div class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200"
                            :class="generalSettings.deliveryEnabled ? 'bg-orange-500' : 'bg-stone-300'"
                            @click="generalSettings.deliveryEnabled = !generalSettings.deliveryEnabled">
                            <div class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                                :class="generalSettings.deliveryEnabled ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </div>
                    </div>
                    <div v-if="generalSettings.deliveryEnabled" class="grid grid-cols-2 gap-4">
                        <div class="space-y-1.5">
                            <label class="text-sm font-semibold text-stone-700">Costo de envío ($)</label>
                            <input v-model.number="generalSettings.deliveryFee" type="number" min="0" step="5"
                                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                        </div>
                        <div class="space-y-1.5">
                            <label class="text-sm font-semibold text-stone-700">Pedido mínimo ($)</label>
                            <input v-model.number="generalSettings.minOrderAmount" type="number" min="0" step="10"
                                class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                        </div>
                    </div>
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
                        <div class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200"
                            :class="ui.isDark ? 'bg-orange-500' : 'bg-stone-300'" @click="ui.toggleDark()">
                            <div class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                                :class="ui.isDark ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Tab Notificaciones -->
        <div v-if="activeTab === 'notifications'">
            <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
                <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
                    <h3 class="font-bold text-stone-800">Alertas del panel</h3>
                </div>
                <div class="divide-y divide-stone-50">
                    <div v-for="(value, key) in notifSettings" :key="key"
                        class="flex items-center justify-between px-6 py-4">
                        <div>
                            <p class="text-sm font-semibold text-stone-700">
                                {{
                                    key === 'newOrder' ? 'Nuevo pedido recibido' :
                                        key === 'orderReady' ? 'Pedido listo para entregar' :
                                            key === 'lowStock' ? 'Stock bajo en inventario' :
                                                key === 'dailyReport' ? 'Reporte diario automático' :
                                                    key === 'emailReports' ? 'Reportes por correo' :
                                'Sonido de notificaciones'
                                }}
                            </p>
                            <p class="text-xs text-stone-400 mt-0.5">
                                {{
                                    key === 'newOrder' ? 'Alerta cuando llegue un pedido nuevo' :
                                        key === 'orderReady' ? 'Cuando el chef marque el pedido listo' :
                                            key === 'lowStock' ? 'Cuando un ingrediente baje del mínimo' :
                                                key === 'dailyReport' ? 'Resumen de ventas cada día a las 10pm' :
                                                    key === 'emailReports' ? 'Enviar reportes semanales al correo' :
                                'Reproducir sonido al recibir notificaciones'
                                }}
                            </p>
                        </div>
                        <div class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200 shrink-0"
                            :class="notifSettings[key] ? 'bg-orange-500' : 'bg-stone-300'"
                            @click="notifSettings[key] = !notifSettings[key]">
                            <div class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                                :class="notifSettings[key] ? 'translate-x-5' : 'translate-x-0.5'"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Tab Mi cuenta -->
        <div v-if="activeTab === 'account'" class="space-y-4">
            <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
                <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
                    <h3 class="font-bold text-stone-800">Información personal</h3>
                </div>
                <div class="px-6 py-5 space-y-4">
                    <!-- Avatar -->
                    <div class="flex items-center gap-4">
                        <div
                            class="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-black text-xl">
                            {{ auth.user?.displayName?.charAt(0)?.toUpperCase() ?? 'A' }}
                        </div>
                        <div>
                            <p class="font-bold text-stone-800">{{ auth.user?.displayName ?? 'Admin' }}</p>
                            <p class="text-sm text-stone-400">{{ auth.user?.email ?? '' }}</p>
                        </div>
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-sm font-semibold text-stone-700">Nombre</label>
                        <input v-model="accountForm.name" type="text"
                            class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                    </div>
                    <div class="space-y-1.5">
                        <label class="text-sm font-semibold text-stone-700">Correo electrónico</label>
                        <input v-model="accountForm.email" type="email" disabled
                            class="w-full px-4 py-2.5 text-sm border border-stone-100 rounded-xl bg-stone-50 text-stone-400 cursor-not-allowed" />
                        <p class="text-xs text-stone-400">El correo se gestiona desde Firebase</p>
                    </div>
                </div>
            </div>

            <!-- Zona de peligro -->
            <div class="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
                <div class="px-6 py-4 border-b border-red-100 bg-red-50">
                    <h3 class="font-bold text-red-700">Zona de peligro</h3>
                </div>
                <div class="px-6 py-5 space-y-4">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm font-semibold text-stone-700">Cerrar sesión</p>
                            <p class="text-xs text-stone-400 mt-0.5">Cerrar sesión en este dispositivo</p>
                        </div>
                        <button
                            class="px-4 py-2 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-xl transition-colors"
                            @click="auth.logout()">
                            Cerrar sesión
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Botón guardar -->
        <div v-if="activeTab !== 'account'" class="flex items-center justify-end gap-3">
            <Transition name="fade">
                <span v-if="saved" class="text-sm text-green-600 font-medium flex items-center gap-1.5">
                    ✓ Cambios guardados
                </span>
            </Transition>
            <button
                class="px-6 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-all shadow-sm shadow-orange-200 hover:-translate-y-0.5 active:translate-y-0"
                @click="saveSettings">
                Guardar cambios
            </button>
        </div>

    </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>