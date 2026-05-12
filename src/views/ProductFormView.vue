<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productsService } from '@/services/products.service'

const route = useRoute()
const router = useRouter()

const isEditing = computed(() => !!route.params.id)
const isLoading = ref(false)
const isSaving = ref(false)
const saveError = ref<string | null>(null)

// Preview de la imagen
const imagePreview = ref<string | null>(null)
const imageFile = ref<File | null>(null)
const dragOver = ref(false)

const form = ref({
  name:        '',
  description: '',
  price:       0,
  category:    'Bebidas Calientes',
  stock:       0,
  isAvailable: true,
  preparationTime: 5,
})

const categories = [
  { name: 'Bebidas Calientes', emoji: '☕' },
  { name: 'Bebidas Frías',     emoji: '🧋' },
  { name: 'Comida',            emoji: '🥐' },
]

const errors = ref<Record<string, string>>({})

onMounted(async () => {
  if (isEditing.value) {
    isLoading.value = true
    try {
      const product = await productsService.getById(Number(route.params.id))
      form.value = {
        name:            product.name,
        description:     product.description,
        price:           product.price,
        category:        product.category.name,
        stock:           product.stock,
        isAvailable:     product.isAvailable,
        preparationTime: 5,
      }
      if (product.imageUrl) {
        imagePreview.value = product.imageUrl
      }
    } catch (err) {
      console.error('Error al cargar producto:', err)
      saveError.value = 'No se pudo cargar el producto. Intenta de nuevo.'
    } finally {
      isLoading.value = false
    }
  }
})

// Manejo de imagen
function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) loadImage(file)
}

function onDrop(e: DragEvent) {
  dragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file && file.type.startsWith('image/')) loadImage(file)
}

function loadImage(file: File) {
  if (file.size > 5 * 1024 * 1024) {
    errors.value.image = 'La imagen no puede pesar más de 5MB'
    return
  }
  imageFile.value = file
  errors.value.image = ''
  const reader = new FileReader()
  reader.onload = (e) => { imagePreview.value = e.target?.result as string }
  reader.readAsDataURL(file)
}

function removeImage() {
  imagePreview.value = null
  imageFile.value = null
}

// Validación
function validate() {
  errors.value = {}
  if (!form.value.name.trim())         errors.value.name        = 'El nombre es requerido'
  if (!form.value.description.trim())  errors.value.description = 'La descripción es requerida'
  if (form.value.price <= 0)           errors.value.price       = 'El precio debe ser mayor a 0'
  if (form.value.stock < 0)            errors.value.stock       = 'El stock no puede ser negativo'
  return Object.keys(errors.value).length === 0
}

async function save() {
  if (!validate()) return
  isSaving.value = true
  saveError.value = null
  try {
    // Buscamos el categoryId — el backend requiere un número
    // Por ahora mandamos 1 como placeholder hasta que el backend exponga /api/categories/
    const categoryId = 1

    const payload = {
      name:        form.value.name,
      description: form.value.description,
      price:       form.value.price,
      categoryId,
      isAvailable: form.value.isAvailable,
      stock:       form.value.stock,
      ...(imageFile.value ? { image: imageFile.value } : {}),
    }

    if (isEditing.value) {
      await productsService.update(Number(route.params.id), payload)
    } else {
      await productsService.create(payload)
    }

    router.push('/products')
  } catch (err: unknown) {
    console.error('Error al guardar producto:', err)
    saveError.value = 'No se pudo guardar el producto. Verifica los datos e intenta de nuevo.'
  } finally {
    isSaving.value = false
  }
}

function resetForm() {
  form.value = { name: '', description: '', price: 0, category: 'Bebidas Calientes', stock: 0, isAvailable: true, preparationTime: 5 }
  imagePreview.value = null
  imageFile.value = null
  errors.value = {}
  saveError.value = null
}
</script>

<template>
  <div class="max-w-3xl mx-auto space-y-5">

    <!-- Botón volver + título -->
    <div class="flex items-center gap-4">
      <button
        class="flex items-center gap-2 text-sm text-stone-500 hover:text-orange-500 transition-colors font-medium"
        @click="router.back()"
      >
        ← Volver
      </button>
      <div class="h-4 w-px bg-stone-200"></div>
      <h2 class="text-lg font-black text-stone-800">
        {{ isEditing ? 'Editar producto' : 'Nuevo producto' }}
      </h2>
    </div>

    <!-- Error global -->
    <div v-if="saveError" class="flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl">
      <span class="text-red-500 text-xl">⚠️</span>
      <p class="text-sm text-red-600 font-medium">{{ saveError }}</p>
      <button class="ml-auto text-stone-400 hover:text-stone-600" @click="saveError = null">✕</button>
    </div>

    <!-- Skeleton de carga -->
    <div v-if="isLoading" class="space-y-4">
      <div class="bg-white rounded-2xl p-6 border border-stone-100 space-y-4 animate-pulse">
        <div class="h-4 bg-stone-100 rounded-full w-1/3"></div>
        <div class="h-10 bg-stone-100 rounded-xl"></div>
        <div class="h-4 bg-stone-100 rounded-full w-1/4"></div>
        <div class="h-24 bg-stone-100 rounded-xl"></div>
      </div>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">

        <!-- Columna izquierda — imagen -->
        <div class="space-y-4">

          <!-- Subida de imagen -->
          <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div class="px-5 py-4 border-b border-stone-100 bg-stone-50">
              <h3 class="font-bold text-stone-800 text-sm">Imagen del producto</h3>
            </div>
            <div class="p-5">

              <!-- Preview -->
              <div v-if="imagePreview" class="relative mb-4">
                <img
                  :src="imagePreview"
                  alt="Preview"
                  class="w-full h-48 object-cover rounded-xl"
                />
                <button
                  class="absolute top-2 right-2 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs transition-colors shadow-lg"
                  @click="removeImage"
                >
                  ✕
                </button>
              </div>

              <!-- Drop zone -->
              <div
                v-else
                class="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200"
                :class="dragOver
                  ? 'border-orange-400 bg-orange-50'
                  : 'border-stone-200 hover:border-orange-300 hover:bg-orange-50/50'"
                @dragover.prevent="dragOver = true"
                @dragleave="dragOver = false"
                @drop.prevent="onDrop"
                @click="($refs.fileInput as HTMLInputElement).click()"
              >
                <div class="text-3xl mb-2">🖼️</div>
                <p class="text-sm font-semibold text-stone-600">
                  Arrastra una imagen aquí
                </p>
                <p class="text-xs text-stone-400 mt-1">o haz clic para seleccionar</p>
                <p class="text-xs text-stone-300 mt-2">PNG, JPG hasta 5MB</p>
              </div>

              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onFileChange"
              />

              <p v-if="errors.image" class="text-xs text-red-500 mt-2">{{ errors.image }}</p>

              <button
                v-if="imagePreview"
                class="w-full mt-3 py-2 text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
                @click="($refs.fileInput as HTMLInputElement).click()"
              >
                Cambiar imagen
              </button>
            </div>
          </div>

          <!-- Disponibilidad -->
          <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div class="px-5 py-4 border-b border-stone-100 bg-stone-50">
              <h3 class="font-bold text-stone-800 text-sm">Disponibilidad</h3>
            </div>
            <div class="p-5 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-semibold text-stone-700">Visible en el menú</p>
                  <p class="text-xs text-stone-400 mt-0.5">Los clientes podrán pedirlo</p>
                </div>
                <div
                  class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200"
                  :class="form.isAvailable ? 'bg-orange-500' : 'bg-stone-300'"
                  @click="form.isAvailable = !form.isAvailable"
                >
                  <div
                    class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                    :class="form.isAvailable ? 'translate-x-5' : 'translate-x-0.5'"
                  ></div>
                </div>
              </div>

              <div
                class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium"
                :class="form.isAvailable
                  ? 'bg-green-50 text-green-700'
                  : 'bg-stone-100 text-stone-500'"
              >
                <span>{{ form.isAvailable ? '✅' : '⏸️' }}</span>
                {{ form.isAvailable ? 'Disponible para pedir' : 'No disponible' }}
              </div>
            </div>
          </div>

        </div>

        <!-- Columna derecha — formulario -->
        <div class="lg:col-span-2 space-y-4">

          <!-- Información básica -->
          <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
              <h3 class="font-bold text-stone-800 text-sm">Información básica</h3>
            </div>
            <div class="px-6 py-5 space-y-4">

              <!-- Nombre -->
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-stone-700">
                  Nombre del producto <span class="text-red-400">*</span>
                </label>
                <input
                  v-model="form.name"
                  type="text"
                  placeholder="Ej. Caramel Macchiato"
                  class="w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                  :class="errors.name ? 'border-red-300 bg-red-50' : 'border-stone-200'"
                />
                <p v-if="errors.name" class="text-xs text-red-500">{{ errors.name }}</p>
              </div>

              <!-- Descripción -->
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-stone-700">
                  Descripción <span class="text-red-400">*</span>
                </label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  placeholder="Describe el producto brevemente..."
                  class="w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all resize-none"
                  :class="errors.description ? 'border-red-300 bg-red-50' : 'border-stone-200'"
                />
                <div class="flex items-center justify-between">
                  <p v-if="errors.description" class="text-xs text-red-500">{{ errors.description }}</p>
                  <p class="text-xs text-stone-300 ml-auto">{{ form.description.length }}/200</p>
                </div>
              </div>

              <!-- Precio y stock -->
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">
                    Precio <span class="text-red-400">*</span>
                  </label>
                  <div class="relative">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-semibold">$</span>
                    <input
                      v-model.number="form.price"
                      type="number"
                      min="0"
                      step="0.50"
                      placeholder="0.00"
                      class="w-full pl-8 pr-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                      :class="errors.price ? 'border-red-300 bg-red-50' : 'border-stone-200'"
                    />
                  </div>
                  <p v-if="errors.price" class="text-xs text-red-500">{{ errors.price }}</p>
                </div>

                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Stock inicial</label>
                  <input
                    v-model.number="form.stock"
                    type="number"
                    min="0"
                    class="w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    :class="errors.stock ? 'border-red-300 bg-red-50' : 'border-stone-200'"
                  />
                  <p v-if="errors.stock" class="text-xs text-red-500">{{ errors.stock }}</p>
                </div>
              </div>

              <!-- Tiempo de preparación -->
              <div class="space-y-1.5">
                <label class="text-sm font-semibold text-stone-700">
                  Tiempo de preparación
                </label>
                <div class="flex items-center gap-3">
                  <input
                    v-model.number="form.preparationTime"
                    type="range"
                    min="1"
                    max="60"
                    class="flex-1 accent-orange-500"
                  />
                  <span class="text-sm font-bold text-orange-500 w-20 text-right">
                    {{ form.preparationTime }} min
                  </span>
                </div>
              </div>

            </div>
          </div>

          <!-- Categoría -->
          <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
              <h3 class="font-bold text-stone-800 text-sm">Categoría</h3>
            </div>
            <div class="px-6 py-5">
              <div class="grid grid-cols-3 gap-3">
                <button
                  v-for="cat in categories"
                  :key="cat.name"
                  type="button"
                  class="flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200"
                  :class="form.category === cat.name
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-stone-200 hover:border-orange-200 hover:bg-orange-50/30'"
                  @click="form.category = cat.name"
                >
                  <span class="text-2xl">{{ cat.emoji }}</span>
                  <span
                    class="text-xs font-semibold text-center leading-tight"
                    :class="form.category === cat.name ? 'text-orange-700' : 'text-stone-600'"
                  >
                    {{ cat.name }}
                  </span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Botones de acción -->
      <div class="flex items-center justify-between bg-white rounded-2xl border border-stone-100 shadow-sm px-6 py-4">
        <button
          class="px-6 py-2.5 text-sm font-semibold text-stone-600 hover:text-stone-800 transition-colors"
          @click="router.back()"
        >
          Cancelar
        </button>
        <div class="flex items-center gap-3">
          <button
            v-if="!isEditing"
            type="button"
            class="px-5 py-2.5 text-sm font-semibold text-orange-600 border border-orange-200 hover:bg-orange-50 rounded-xl transition-colors"
            @click="resetForm"
          >
            Limpiar
          </button>
          <button
            class="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed rounded-xl transition-all shadow-sm shadow-orange-200 hover:-translate-y-0.5 active:translate-y-0"
            :disabled="isSaving"
            @click="save"
          >
            <svg v-if="isSaving" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <span>{{ isSaving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear producto' }}</span>
          </button>
        </div>
      </div>

    </template>
  </div>
</template>