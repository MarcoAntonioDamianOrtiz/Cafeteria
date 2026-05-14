import { useRoute } from 'vue-router'
import api from '../services/api'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'

// Mapa ruta → endpoint real + nombre de archivo
const EXPORT_CONFIG: Record<
  string,
  { endpoint: string; filename: string; sheetName: string }
> = {
  '/orders': {
    endpoint: '/orders/',
    filename: 'pedidos',
    sheetName: 'Pedidos',
  },

  '/products': {
    endpoint: '/products/',
    filename: 'productos',
    sheetName: 'Productos',
  },

  '/users': {
    endpoint: '/users/',
    filename: 'usuarios',
    sheetName: 'Usuarios',
  },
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

      // Crear workbook
      const workbook = new ExcelJS.Workbook()

      const worksheet = workbook.addWorksheet(config.sheetName)

      // Configurar columnas automáticamente
      worksheet.columns = Object.keys(rows[0] ?? {}).map((key) => ({
        header: key,
        key: key,
        width: Math.max(
          key.length,
          ...rows.map((r) => String(r[key] ?? '').length)
        ) + 2,
      }))

      // Agregar filas
      rows.forEach((row) => {
        worksheet.addRow(row)
      })

      // Estilo encabezados
      worksheet.getRow(1).font = {
        bold: true,
      }

      // Generar archivo
      const buffer = await workbook.xlsx.writeBuffer()

      const blob = new Blob(
        [buffer],
        {
          type:
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }
      )

      const date = new Date().toISOString().split('T')[0]

      saveAs(
        blob,
        `cafeteria_${config.filename}_${date}.xlsx`
      )
    } catch (err) {
      console.error('Error al exportar:', err)

      alert(
        'Ocurrió un error al generar el archivo. Verifica la conexión con el servidor.'
      )
    }
  }

  return { exportToExcel }
}