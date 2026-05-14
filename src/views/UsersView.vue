<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usersService } from '@/services/users.service'
import type { User } from '@/types/user.types'
import type { UserRole } from '@/types/api.types'

const users = ref<User[]>([])
const isLoading = ref(true)
const loadError = ref<string | null>(null)

const roleConfig: Record<UserRole, { label: string; classes: string; icon: string }> = {
  admin:    { label: 'Administrador', classes: 'bg-purple-100 text-purple-700', icon: '👑' },
  chef:     { label: 'Chef',          classes: 'bg-orange-100 text-orange-700', icon: '👨‍🍳' },
  cashier:  { label: 'Cajero',        classes: 'bg-blue-100 text-blue-700',     icon: '💳' },
  delivery: { label: 'Repartidor',    classes: 'bg-green-100 text-green-700',   icon: '🛵' },
}

const searchQuery = ref('')
const activeRole = ref<UserRole | 'all'>('all')
const showModal = ref(false)
const editingUser = ref<User | null>(null)
const deleteConfirmId = ref<number | null>(null)
const isSaving = ref(false)
const form = ref({ name: '', email: '', role: 'cashier' as UserRole, isActive: true })

const roleFilters: { label: string; value: UserRole | 'all' }[] = [
  { label: 'Todos',           value: 'all'      },
  { label: 'Administradores', value: 'admin'    },
  { label: 'Chefs',           value: 'chef'     },
  { label: 'Cajeros',         value: 'cashier'  },
  { label: 'Repartidores',    value: 'delivery' },
]

const filteredUsers = computed(() =>
  users.value.filter(u => {
    const matchRole = activeRole.value === 'all' || u.role === activeRole.value
    const matchSearch =
      u.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.value.toLowerCase())
    return matchRole && matchSearch
  })
)

const countByRole = computed(() => ({
  all:      users.value.length,
  admin:    users.value.filter(u => u.role === 'admin').length,
  chef:     users.value.filter(u => u.role === 'chef').length,
  cashier:  users.value.filter(u => u.role === 'cashier').length,
  delivery: users.value.filter(u => u.role === 'delivery').length,
}))

async function fetchUsers() {
  isLoading.value = true
  loadError.value = null
  try {
    users.value = await usersService.getAll()
  } catch (err) {
    console.error('Error al cargar usuarios:', err)
    loadError.value = 'No se pudieron cargar los usuarios. Verifica la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}

function openCreate() {
  editingUser.value = null
  form.value = { name: '', email: '', role: 'cashier', isActive: true }
  showModal.value = true
}

function openEdit(user: User) {
  editingUser.value = user
  form.value = { name: user.name, email: user.email, role: user.role, isActive: user.isActive }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingUser.value = null
}

async function saveUser() {
  isSaving.value = true
  try {
    if (editingUser.value) {
      // El backend solo permite editar el perfil propio vía PUT /api/users/me/
      // Para editar otros usuarios se necesita un endpoint admin (no documentado aún)
      // Por ahora actualizamos localmente hasta que el backend lo soporte
      const idx = users.value.findIndex(u => u.id === editingUser.value!.id)
      if (idx !== -1) users.value[idx] = { ...users.value[idx], ...form.value }
    } else {
      // No hay endpoint POST /api/users/ documentado (solo /api/auth/register/ para auto-registro)
      // Simulamos localmente hasta que el backend lo soporte
      users.value.push({
        id: Date.now(),
        name: form.value.name,
        email: form.value.email,
        role: form.value.role,
        isActive: form.value.isActive,
        createdAt: new Date().toISOString().split('T')[0],
      })
    }
    closeModal()
  } catch (err) {
    console.error('Error al guardar usuario:', err)
  } finally {
    isSaving.value = false
  }
}

async function toggleActive(user: User) {
  // Actualiza localmente (el backend no tiene endpoint admin de toggle documentado)
  user.isActive = !user.isActive
}

async function deleteUser() {
  if (deleteConfirmId.value === null) return
  try {
    // DELETE /api/users/me/ solo permite eliminar la cuenta propia
    // Para eliminar otros usuarios el backend necesitaría un endpoint admin
    users.value = users.value.filter(u => u.id !== deleteConfirmId.value)
    deleteConfirmId.value = null
  } catch (err) {
    console.error('Error al eliminar usuario:', err)
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}

function initials(name: string) {
  return name.split(' ').map(n => n.charAt(0)).slice(0, 2).join('').toUpperCase()
}

onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="space-y-5">

    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
        <input v-model="searchQuery" type="text" placeholder="Buscar por nombre o correo..."
          class="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
      </div>
      <button class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors shadow-sm shadow-orange-200" @click="openCreate">
        <span>+</span> Nuevo usuario
      </button>
    </div>

    <!-- Error -->
    <div v-if="loadError" class="flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl">
      <span class="text-red-500 text-xl">⚠️</span>
      <p class="text-sm text-red-600 font-medium">{{ loadError }}</p>
      <button class="ml-auto text-sm font-medium text-red-600 hover:text-red-800" @click="fetchUsers">Reintentar</button>
    </div>

    <div class="flex flex-wrap gap-2">
      <button v-for="f in roleFilters" :key="f.value"
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all"
        :class="activeRole === f.value ? 'bg-orange-500 text-white shadow-sm shadow-orange-200' : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300'"
        @click="activeRole = f.value">
        {{ f.label }}
        <span class="text-xs px-1.5 py-0.5 rounded-full font-bold"
          :class="activeRole === f.value ? 'bg-orange-400 text-white' : 'bg-stone-100 text-stone-500'">
          {{ countByRole[f.value] }}
        </span>
      </button>
    </div>

    <!-- Cargando -->
    <div v-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <div v-for="i in 3" :key="i" class="bg-white rounded-2xl border border-stone-100 shadow-sm p-5 animate-pulse space-y-4">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-stone-100"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-stone-100 rounded-full w-2/3"></div>
            <div class="h-3 bg-stone-100 rounded-full w-1/2"></div>
          </div>
        </div>
        <div class="h-8 bg-stone-100 rounded-xl w-1/3"></div>
        <div class="h-8 bg-stone-100 rounded-xl"></div>
      </div>
    </div>

    <!-- Sin usuarios -->
    <div v-else-if="filteredUsers.length === 0 && !loadError" class="empty-state">
      <p class="empty-state__icon">👤</p>
      <p class="empty-state__title">
        {{ users.length === 0 ? 'No hay usuarios registrados' : 'No hay usuarios que coincidan' }}
      </p>
      <p class="empty-state__sub">
        {{ users.length === 0 ? 'Crea el primer usuario con el botón de arriba' : 'Intenta cambiar los filtros' }}
      </p>
    </div>

    <!-- Grid de usuarios -->
    <div v-else-if="!isLoading" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <div v-for="user in filteredUsers" :key="user.id"
        class="bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
        :class="!user.isActive && 'opacity-60'">
        <div class="p-5 space-y-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-black text-sm shrink-0">
              {{ initials(user.name) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-bold text-stone-800 truncate">{{ user.name }}</p>
              <p class="text-xs text-stone-400 truncate">{{ user.email }}</p>
            </div>
            <span class="text-xs px-1.5 py-0.5 rounded-full font-semibold shrink-0"
              :class="user.isActive ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-400'">
              {{ user.isActive ? 'Activo' : 'Inactivo' }}
            </span>
          </div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
            :class="roleConfig[user.role].classes">
            {{ roleConfig[user.role].icon }} {{ roleConfig[user.role].label }}
          </span>
          <p class="text-xs text-stone-400">Miembro desde {{ formatDate(user.createdAt) }}</p>
          <div class="flex items-center gap-2 pt-1 border-t border-stone-50">
            <button class="flex-1 py-2 text-xs font-semibold rounded-xl transition-colors"
              :class="user.isActive ? 'bg-stone-100 text-stone-600 hover:bg-stone-200' : 'bg-green-100 text-green-700 hover:bg-green-200'"
              @click="toggleActive(user)">
              {{ user.isActive ? 'Desactivar' : 'Activar' }}
            </button>
            <button class="flex-1 py-2 text-xs font-semibold bg-orange-100 text-orange-700 hover:bg-orange-200 rounded-xl transition-colors" @click="openEdit(user)">
              ✏ Editar
            </button>
            <button class="w-8 h-8 flex items-center justify-center text-red-400 hover:bg-red-50 rounded-xl transition-colors" @click="deleteConfirmId = user.id">
              🗑
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal crear/editar -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="closeModal">
          <Transition name="slide-up">
            <div v-if="showModal" class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
              <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100">
                <h3 class="font-bold text-stone-800">{{ editingUser ? 'Editar usuario' : 'Nuevo usuario' }}</h3>
                <button class="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500" @click="closeModal">✕</button>
              </div>
              <form class="px-6 py-5 space-y-4" @submit.prevent="saveUser">
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Nombre completo</label>
                  <input v-model="form.name" type="text" required placeholder="Ej. Chef Roberto"
                    class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                </div>
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Correo electrónico</label>
                  <input v-model="form.email" type="email" required placeholder="usuario@cafeteria.com"
                    class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                </div>
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Rol</label>
                  <div class="grid grid-cols-2 gap-2">
                    <button v-for="role in (['admin', 'chef', 'cashier', 'delivery'] as UserRole[])" :key="role"
                      type="button"
                      class="flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all"
                      :class="form.role === role ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-stone-200 text-stone-600 hover:border-stone-300'"
                      @click="form.role = role">
                      {{ roleConfig[role].icon }} {{ roleConfig[role].label }}
                    </button>
                  </div>
                </div>
                <label class="flex items-center gap-3 cursor-pointer">
                  <div class="relative w-11 h-6 rounded-full transition-colors duration-200"
                    :class="form.isActive ? 'bg-orange-500' : 'bg-stone-300'"
                    @click="form.isActive = !form.isActive">
                    <div class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                      :class="form.isActive ? 'translate-x-5' : 'translate-x-0.5'"></div>
                  </div>
                  <span class="text-sm font-medium text-stone-700">{{ form.isActive ? 'Usuario activo' : 'Usuario inactivo' }}</span>
                </label>
                <div class="flex gap-3 pt-2">
                  <button type="button" class="flex-1 py-3 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors" @click="closeModal">Cancelar</button>
                  <button type="submit" :disabled="isSaving" class="flex-1 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 rounded-xl transition-colors">
                    {{ isSaving ? 'Guardando...' : editingUser ? 'Guardar cambios' : 'Crear usuario' }}
                  </button>
                </div>
              </form>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal confirmar eliminar -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="deleteConfirmId !== null" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="deleteConfirmId = null">
          <div class="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center space-y-4">
            <div class="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center text-2xl mx-auto">🗑</div>
            <div>
              <h3 class="font-bold text-stone-800">¿Eliminar usuario?</h3>
              <p class="text-sm text-stone-500 mt-1">Esta acción no se puede deshacer.</p>
            </div>
            <div class="flex gap-3">
              <button class="flex-1 py-2.5 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors" @click="deleteConfirmId = null">Cancelar</button>
              <button class="flex-1 py-2.5 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors" @click="deleteUser">Sí, eliminar</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>