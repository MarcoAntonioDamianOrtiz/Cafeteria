<script setup lang="ts">
import { ref } from 'vue'

const activeId = ref<string | null>(null)

const faqs = [
  {
    id: 'pedidos',
    question: '¿Cómo gestiono los pedidos?',
    answer:
      'Ve a la sección "Pedidos" en el menú lateral. Verás todos los pedidos activos agrupados por estado. Puedes aceptarlos, marcarlos como listos o entregarlos con el botón de cada tarjeta. Haz clic en una tarjeta para ver el detalle completo.',
  },
  {
    id: 'productos',
    question: '¿Cómo agrego o edito productos del menú?',
    answer:
      'Ve a "Productos" y haz clic en "+ Nuevo producto". Rellena nombre, descripción, precio, stock y categoría. Para editar uno existente haz clic en "Editar" en su fila. Los cambios se sincronizan con el backend automáticamente.',
  },
  {
    id: 'inventario',
    question: '¿Cómo controlo el inventario?',
    answer:
      'En "Inventario" puedes ver el stock de cada ingrediente. Usa los botones + y − para ajustar cantidades. Crea nuevos ingredientes con el botón superior y define el stock mínimo para recibir alertas de stock bajo.',
  },
  {
    id: 'ventas',
    question: '¿Cómo veo las ventas y hago el corte de caja?',
    answer:
      'Ve a "Ventas". Selecciona el periodo (Hoy, Semana o Mes) para ver el resumen de ingresos, pedidos y ticket promedio. El corte de caja muestra los totales del periodo seleccionado de forma automática.',
  },
  {
    id: 'pagos',
    question: '¿Cómo consulto el historial de pagos?',
    answer:
      'Ve a "Pagos" en el menú lateral. Ahí puedes ver todos los pagos registrados, el método utilizado (efectivo o tarjeta), el monto y el estado de cada transacción asociada a un pedido.',
  },
  {
    id: 'estado',
    question: '¿Cuáles son los estados de un pedido?',
    answer:
      'Pendiente → el pedido llegó y espera ser aceptado. Preparando → el chef está trabajando en él. Listo → el pedido está listo para entrega. Entregado → el cliente recibió su pedido. Cancelado → el pedido fue cancelado.',
  },
  {
    id: 'exportar',
    question: '¿Cómo exporto datos a Excel?',
    answer:
      'En el encabezado del panel hay un botón "Exportar". Funciona según la sección donde estés: en Pedidos exporta pedidos, en Productos exporta el catálogo, en Clientes exporta usuarios.',
  },
  {
    id: 'ajustes',
    question: '¿Cómo cambio los datos de la cafetería?',
    answer:
      'Ve a "Ajustes" → pestaña "General". Puedes actualizar nombre, dirección, teléfono, horarios y configuración de delivery. Haz clic en "Guardar cambios" para aplicar.',
  },
]

const secciones = [
  { icon: '◈', nombre: 'Dashboard',  desc: 'Resumen del día en tiempo real' },
  { icon: '◎', nombre: 'Pedidos',    desc: 'Gestiona y actualiza pedidos' },
  { icon: '❖', nombre: 'Productos',  desc: 'Catálogo del menú' },
  { icon: '▦', nombre: 'Inventario', desc: 'Control de stock e ingredientes' },
  { icon: '▲', nombre: 'Ventas',     desc: 'Reportes y corte de caja' },
  { icon: '◉', nombre: 'Clientes',   desc: 'Usuarios registrados' },
  { icon: '💳', nombre: 'Pagos',      desc: 'Historial de transacciones' },
  { icon: '⚙', nombre: 'Ajustes',    desc: 'Configuración del negocio' },
  { icon: '❓', nombre: 'Ayuda',      desc: 'Esta sección' },
]

const contactos = [
  { icon: '📧', etiqueta: 'Correo de soporte',   valor: 'soporte@cafeteriaxd.com' },
  { icon: '📱', etiqueta: 'WhatsApp',             valor: '+52 222 000 0000' },
  { icon: '🕐', etiqueta: 'Horario de atención',  valor: 'Lunes a viernes, 9am – 6pm' },
]

function toggle(id: string) {
  activeId.value = activeId.value === id ? null : id
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-5">

    <!-- Encabezado -->
    <div class="bg-white rounded-2xl border border-stone-100 shadow-sm p-6 flex items-center gap-5">
      <div class="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center text-3xl shrink-0">
        ❓
      </div>
      <div>
        <h1 class="text-xl font-black text-stone-800">Ayuda y soporte técnico</h1>
        <p class="text-sm text-stone-400 mt-0.5">
          Encuentra respuestas rápidas o contáctanos directamente
        </p>
      </div>
    </div>

    <!-- Preguntas frecuentes -->
    <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
        <h2 class="font-bold text-stone-800">Preguntas frecuentes</h2>
        <p class="text-xs text-stone-400 mt-0.5">Haz clic en una pregunta para ver la respuesta</p>
      </div>

      <div class="divide-y divide-stone-50">
        <div v-for="faq in faqs" :key="faq.id">

          <!-- Pregunta -->
          <button
            class="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-stone-50 transition-colors"
            @click="toggle(faq.id)"
          >
            <span class="text-sm font-semibold text-stone-800 pr-4">{{ faq.question }}</span>
            <span
              class="text-stone-400 shrink-0 transition-transform duration-200 text-xs"
              :class="activeId === faq.id ? 'rotate-180' : ''"
            >
              ▾
            </span>
          </button>

          <!-- Respuesta -->
          <Transition name="fade">
            <div v-if="activeId === faq.id" class="px-6 pb-4">
              <p class="text-sm text-stone-600 leading-relaxed bg-orange-50 border border-orange-100 px-4 py-3 rounded-xl">
                {{ faq.answer }}
              </p>
            </div>
          </Transition>

        </div>
      </div>
    </div>

    <!-- Guía rápida de secciones -->
    <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
        <h2 class="font-bold text-stone-800">Guía rápida del panel</h2>
      </div>
      <div class="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="sec in secciones"
          :key="sec.nombre"
          class="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-100 hover:border-orange-200 hover:bg-orange-50 transition-colors"
        >
          <span class="text-orange-500 text-lg w-6 text-center shrink-0">{{ sec.icon }}</span>
          <div>
            <p class="text-sm font-semibold text-stone-800">{{ sec.nombre }}</p>
            <p class="text-xs text-stone-400">{{ sec.desc }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Contacto directo -->
    <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-stone-100 bg-stone-50">
        <h2 class="font-bold text-stone-800">Contacto directo</h2>
      </div>
      <div class="px-6 py-5 space-y-4">
        <p class="text-sm text-stone-500">
          ¿No encontraste lo que buscabas? Contáctanos y te ayudamos a resolver el problema.
        </p>
        <div class="space-y-3">
          <div
            v-for="c in contactos"
            :key="c.etiqueta"
            class="flex items-center gap-4 p-4 rounded-xl bg-stone-50 border border-stone-100"
          >
            <span class="text-2xl shrink-0">{{ c.icon }}</span>
            <div>
              <p class="text-xs text-stone-400 font-medium">{{ c.etiqueta }}</p>
              <p class="text-sm font-semibold text-stone-800">{{ c.valor }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pie de página -->
    <p class="text-center text-xs text-stone-300 pb-2">
      Cafetería XD · Panel Admin v1.0 · 2026
    </p>

  </div>
</template>