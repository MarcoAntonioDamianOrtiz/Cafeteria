import { useRoute } from 'vue-router'
import { useProductsStore, type ProductPrice } from '@/stores/products'

// Datos mock para secciones que aún no tienen store reactivo
const MOCK_ORDERS = [
    { Pedido: '#0041', Cliente: 'María López', Teléfono: '555-1234', Tipo: 'Domicilio', Total: 87.00, Estado: 'Preparando', Fecha: '2024-01-15 14:32' },
    { Pedido: '#0040', Cliente: 'Carlos Ruiz', Teléfono: '555-5678', Tipo: 'Local', Total: 32.00, Estado: 'Preparando', Fecha: '2024-01-15 14:25' },
    { Pedido: '#0039', Cliente: 'Ana Martínez', Teléfono: '555-9012', Tipo: 'Local', Total: 54.50, Estado: 'Listo', Fecha: '2024-01-15 14:18' },
    { Pedido: '#0038', Cliente: 'Luis González', Teléfono: '555-3456', Tipo: 'Domicilio', Total: 112.00, Estado: 'Entregado', Fecha: '2024-01-15 14:05' },
    { Pedido: '#0037', Cliente: 'Sofia Herrera', Teléfono: '555-7890', Tipo: 'Local', Total: 45.00, Estado: 'Cancelado', Fecha: '2024-01-15 13:55' },
]

const MOCK_INVENTORY = [
    { ID: 1, Ingrediente: 'Granos de café', Categoría: 'Café', 'Stock actual': 12, 'Stock mínimo': 5, Unidad: 'kg', Estado: 'OK', 'Última actualización': '2024-01-15' },
    { ID: 2, Ingrediente: 'Leche entera', Categoría: 'Lácteos', 'Stock actual': 8, 'Stock mínimo': 10, Unidad: 'L', Estado: 'Stock bajo', 'Última actualización': '2024-01-15' },
    { ID: 3, Ingrediente: 'Leche de almendra', Categoría: 'Lácteos', 'Stock actual': 3, 'Stock mínimo': 5, Unidad: 'L', Estado: 'Stock bajo', 'Última actualización': '2024-01-14' },
    { ID: 4, Ingrediente: 'Jarabe de caramelo', Categoría: 'Jarabes', 'Stock actual': 6, 'Stock mínimo': 3, Unidad: 'botellas', Estado: 'OK', 'Última actualización': '2024-01-15' },
    { ID: 5, Ingrediente: 'Jarabe de vainilla', Categoría: 'Jarabes', 'Stock actual': 2, 'Stock mínimo': 3, Unidad: 'botellas', Estado: 'Stock bajo', 'Última actualización': '2024-01-13' },
    { ID: 6, Ingrediente: 'Crema para batir', Categoría: 'Lácteos', 'Stock actual': 15, 'Stock mínimo': 8, Unidad: 'L', Estado: 'OK', 'Última actualización': '2024-01-15' },
    { ID: 7, Ingrediente: 'Harina', Categoría: 'Panadería', 'Stock actual': 20, 'Stock mínimo': 10, Unidad: 'kg', Estado: 'OK', 'Última actualización': '2024-01-12' },
    { ID: 8, Ingrediente: 'Mantequilla', Categoría: 'Panadería', 'Stock actual': 4, 'Stock mínimo': 5, Unidad: 'kg', Estado: 'Stock bajo', 'Última actualización': '2024-01-14' },
    { ID: 10, Ingrediente: 'Vasos desechables', Categoría: 'Insumos', 'Stock actual': 200, 'Stock mínimo': 100, Unidad: 'pzas', Estado: 'OK', 'Última actualización': '2024-01-10' },
]

const MOCK_REPORTS = [
    { Pedido: '#0041', Cliente: 'María López', Método: 'Efectivo', Total: 87.00, Fecha: '15 ene, 14:32' },
    { Pedido: '#0040', Cliente: 'Carlos Ruiz', Método: 'Tarjeta', Total: 32.00, Fecha: '15 ene, 14:25' },
    { Pedido: '#0039', Cliente: 'Ana Martínez', Método: 'App', Total: 54.50, Fecha: '15 ene, 14:18' },
    { Pedido: '#0038', Cliente: 'Luis González', Método: 'Tarjeta', Total: 112.00, Fecha: '15 ene, 14:05' },
    { Pedido: '#0036', Cliente: 'Diego Ramos', Método: 'Efectivo', Total: 29.00, Fecha: '15 ene, 13:48' },
]

const MOCK_USERS = [
    { ID: 1, Nombre: 'Admin Principal', Correo: 'admin@cafeteria.com', Rol: 'Administrador', Estado: 'Activo', 'Fecha de alta': '2023-08-01' },
    { ID: 2, Nombre: 'Chef Roberto', Correo: 'roberto@cafeteria.com', Rol: 'Chef', Estado: 'Activo', 'Fecha de alta': '2023-09-15' },
    { ID: 3, Nombre: 'Cajera Laura', Correo: 'laura@cafeteria.com', Rol: 'Cajero', Estado: 'Activo', 'Fecha de alta': '2023-10-20' },
    { ID: 4, Nombre: 'Repartidor Pedro', Correo: 'pedro@cafeteria.com', Rol: 'Repartidor', Estado: 'Activo', 'Fecha de alta': '2024-01-05' },
    { ID: 5, Nombre: 'Chef Daniela', Correo: 'daniela@cafeteria.com', Rol: 'Chef', Estado: 'Inactivo', 'Fecha de alta': '2023-11-10' },
]

const MOCK_DASHBOARD = [
    { Métrica: 'Ventas Hoy', Valor: '$1,240.50', Cambio: '+12.8% vs ayer' },
    { Métrica: 'Pedidos Hoy', Valor: '42', Cambio: '+10.5% vs ayer' },
    { Métrica: 'Clientes Nuevos', Valor: '35', Cambio: '+12% vs ayer' },
    { Métrica: 'Ticket Promedio', Valor: '$29.54', Cambio: '+5% vs ayer' },
]

// Convierte el precio (puede ser objeto o número) a texto legible
function formatPrice(price: ProductPrice): string {
    if (typeof price === 'number') return `$${price}`
    if (typeof price === 'object') {
        if ('single' in price && price.single) return `$${price.single}`
        if ('ch' in price && 'gr' in price) return `$${price.ch} / $${price.gr}`
        if ('ch' in price) return `$${price.ch}`
        if ('gr' in price) return `$${price.gr}`
    }
    return '—'
}

// Carga dinámica de SheetJS desde CDN (no requiere npm install)
async function loadXLSX(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
        if ((window as any)['XLSX']) {
            resolve((window as any)['XLSX'])
            return
        }
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
        script.onload = () => resolve((window as any)['XLSX'])
        script.onerror = reject
        document.head.appendChild(script)
    })
}

export function useExport() {
    const route = useRoute()

    async function exportToExcel() {
        // El store de productos se usa aquí para leer el estado reactivo actual
        const productsStore = useProductsStore()

        type ExportConfig = { filename: string; sheetName: string; getData: () => object[] }

        const EXPORT_CONFIG: Record<string, ExportConfig> = {
            '/dashboard': {
                filename: 'dashboard',
                sheetName: 'Resumen del día',
                getData: () => MOCK_DASHBOARD,
            },
            '/orders': {
                filename: 'pedidos',
                sheetName: 'Pedidos',
                getData: () => MOCK_ORDERS,
            },
            '/products': {
                filename: 'productos',
                sheetName: 'Productos',
                // Lee directamente del store reactivo — refleja cambios en tiempo real:
                // productos nuevos, eliminados, disponibilidad actualizada, etc.
                getData: () =>
                    productsStore.products.map((p: any, index: number) => ({
                        '#': index + 1,
                        ID: p.id,
                        Nombre: p.name,
                        Descripción: p.description,
                        Precio: formatPrice(p.price as ProductPrice),
                        Categoría: p.category.name,
                        Disponible: p.isAvailable ? 'Sí' : 'No',
                        Stock: p.stock,
                        'Precio CH': typeof p.price === 'object' && 'ch' in p.price ? `$${(p.price as any).ch}` : (typeof p.price === 'number' ? `$${p.price}` : '—'),
                        'Precio GR': typeof p.price === 'object' && 'gr' in p.price ? `$${(p.price as any).gr}` : (typeof p.price === 'number' ? `$${p.price}` : '—'),
                    })),
            },
            '/inventory': {
                filename: 'inventario',
                sheetName: 'Inventario',
                getData: () => MOCK_INVENTORY,
            },
            '/reports': {
                filename: 'ventas',
                sheetName: 'Ventas',
                getData: () => MOCK_REPORTS,
            },
            '/users': {
                filename: 'usuarios',
                sheetName: 'Usuarios',
                getData: () => MOCK_USERS,
            },
        }

        const config = EXPORT_CONFIG[route.path]

        if (!config) {
            alert('No hay datos para exportar en esta sección.')
            return
        }

        try {
            const XLSX = await loadXLSX()
            const data = config.getData()

            if (data.length === 0) {
                alert('No hay datos para exportar.')
                return
            }

            const wb = XLSX.utils.book_new()
            const ws = XLSX.utils.json_to_sheet(data)

            // Ancho de columnas automático basado en el contenido
            const cols = Object.keys(data[0] ?? {}).map((key) => ({
                wch: Math.max(
                    key.length,
                    ...data.map((row) => String((row as Record<string, unknown>)[key] ?? '').length),
                ) + 2,
            }))
            ws['!cols'] = cols

            XLSX.utils.book_append_sheet(wb, ws, config.sheetName)

            const date = new Date().toISOString().split('T')[0]
            XLSX.writeFile(wb, `cafeteria_${config.filename}_${date}.xlsx`)
        } catch (err) {
            console.error('Error al exportar:', err)
            alert('Ocurrió un error al generar el archivo. Intenta de nuevo.')
        }
    }

    return { exportToExcel }
}