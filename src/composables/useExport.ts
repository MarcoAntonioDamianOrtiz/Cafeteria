import { useRoute } from 'vue-router'
import api from '../services/api'

// Carga dinámica de SheetJS desde CDN
async function loadXLSX() {
  return new Promise<typeof import('xlsx')>((resolve, reject) => {
    if ((window as unknown as Record<string, unknown>)['XLSX']) {
      resolve((window as unknown as Record<string, typeof import('xlsx')>)['XLSX'])
      return
    }
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
    script.onload = () => resolve((window as unknown as Record<string, typeof import('xlsx')>)['XLSX'])
    script.onerror = reject
    document.head.appendChild(script)
  })
}

// Mapa ruta → endpoint real + nombre de archivo
const EXPORT_CONFIG: Record<string, { endpoint: string; filename: string; sheetName: string }> = {
  '/orders':   { endpoint: '/orders/',   filename: 'pedidos',    sheetName: 'Pedidos'    },
  '/products': { endpoint: '/products/', filename: 'productos',  sheetName: 'Productos'  },
  '/users':    { endpoint: '/users/',    filename: 'usuarios',   sheetName: 'Usuarios'   },
}

export function useExport() {
  const route = useRoute()

  async function exportToExcel() {
    const config = EXPORT_CONFIG[route.path]

    if (!config) {
      alert('No hay exportación disponible para esta sección.')
      return
    }

    try {
      // Obtener datos del endpoint real
      const { data } = await api.get(config.endpoint)
      const rows: Record<string, unknown>[] = Array.isArray(data)
        ? data
        : (data as any).results ?? []

      if (rows.length === 0) {
        alert('No hay datos para exportar.')
        return
      }

      const XLSX = await loadXLSX()
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(rows)

      // Auto-ancho de columnas
      const cols = Object.keys(rows[0] ?? {}).map(key => ({
        wch: Math.max(
          key.length,
          ...rows.map((r) => String(r[key] ?? '').length)
        ) + 2,
      }))
      ws['!cols'] = cols

      XLSX.utils.book_append_sheet(wb, ws, config.sheetName)
      const date = new Date().toISOString().split('T')[0]
      XLSX.writeFile(wb, `cafeteria_${config.filename}_${date}.xlsx`)
    } catch (err) {
      console.error('Error al exportar:', err)
      alert('Ocurrió un error al generar el archivo. Verifica la conexión con el servidor.')
    }
  }

  return { exportToExcel }
}