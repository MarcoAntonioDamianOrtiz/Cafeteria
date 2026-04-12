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

// Mapa de rutas → config de exportación
// TODO: cuando tu amigo te dé los endpoints, reemplaza cada getData()
// con una llamada real a la API, por ejemplo:
//   getData: async () => { const { data } = await api.get('/pedidos/export/'); return data }
const EXPORT_CONFIG: Record<string, { filename: string; sheetName: string }> = {
    '/dashboard': { filename: 'dashboard', sheetName: 'Resumen del día' },
    '/orders': { filename: 'pedidos', sheetName: 'Pedidos' },
    '/products': { filename: 'productos', sheetName: 'Productos' },
    '/inventory': { filename: 'inventario', sheetName: 'Inventario' },
    '/reports': { filename: 'ventas', sheetName: 'Ventas' },
    '/users': { filename: 'usuarios', sheetName: 'Usuarios' },
}

// Endpoints de exportación — tu amigo los completará
const EXPORT_ENDPOINTS: Record<string, string> = {
    '/dashboard': '/dashboard/export/',
    '/orders': '/pedidos/export/',
    '/products': '/productos/export/',
    '/inventory': '/inventario/export/',
    '/reports': '/reportes/export/',
    '/users': '/usuarios/export/',
}

export function useExport() {
    const route = useRoute()

    async function exportToExcel() {
        const config = EXPORT_CONFIG[route.path]
        const endpoint = EXPORT_ENDPOINTS[route.path]

        if (!config) {
            alert('No hay datos para exportar en esta sección.')
            return
        }

        try {
            // TODO: descomentar cuando el backend esté listo
            // const { data } = await api.get(endpoint)
            // const rows = Array.isArray(data) ? data : data.results ?? []

            // Por ahora avisa que el backend no está conectado
            alert('Exportación no disponible aún. Conecta el backend para habilitar esta función.')
            return

            const XLSX = await loadXLSX()
            // const wb = XLSX.utils.book_new()
            // const ws = XLSX.utils.json_to_sheet(rows)
            // const cols = Object.keys(rows[0] ?? {}).map(key => ({
            //   wch: Math.max(key.length, ...rows.map((r: Record<string, unknown>) => String(r[key] ?? '').length)) + 2,
            // }))
            // ws['!cols'] = cols
            // XLSX.utils.book_append_sheet(wb, ws, config.sheetName)
            // const date = new Date().toISOString().split('T')[0]
            // XLSX.writeFile(wb, `cafeteria_${config.filename}_${date}.xlsx`)
        } catch (err) {
            console.error('Error al exportar:', err)
            alert('Ocurrió un error al generar el archivo. Intenta de nuevo.')
        }
    }

    return { exportToExcel }
}