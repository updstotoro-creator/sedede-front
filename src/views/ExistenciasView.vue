<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInventarioStore } from '../stores/inventario'

const route = useRoute()
const router = useRouter()
const store = useInventarioStore()

const busqueda = ref('')
const filtroAlmacen = ref(route.query.almacen_id ? String(route.query.almacen_id) : '')
const filtroItem = ref(route.query.item_id ? String(route.query.item_id) : '')
const filtroAlerta = ref('')

const existenciasFiltradas = computed(() => {
  const q = busqueda.value.toLowerCase()
  return store.existencias.filter((e) => {
    const okQ = !q ||
      (e.codigo ?? '').toLowerCase().includes(q) ||
      (e.item_nombre ?? '').toLowerCase().includes(q) ||
      (e.almacen_nombre ?? '').toLowerCase().includes(q) ||
      (e.lote ?? '').toLowerCase().includes(q)
    const okAlm = !filtroAlmacen.value || String(e.almacen_id) === String(filtroAlmacen.value)
    const okItem = !filtroItem.value || String(e.item_id) === String(filtroItem.value)
    const okAlerta = !filtroAlerta.value || e.alerta === filtroAlerta.value
    return okQ && okAlm && okItem && okAlerta
  })
})

const totalItems = computed(() => store.existenciasResumen.total_items || new Set(existenciasFiltradas.value.map((e) => e.item_id)).size)
const conStock = computed(() => existenciasFiltradas.value.filter((e) => e.stock > 0).length)
const sinStock = computed(() => existenciasFiltradas.value.filter((e) => e.stock <= 0).length)
const bajoMinimo = computed(() => existenciasFiltradas.value.filter((e) => e.alerta === 'bajo').length)

function alertaBadge(e) {
  if (e.stock <= 0) return { label: 'Sin Stock', class: 'bg-red-100 text-red-700' }
  if (e.alerta === 'bajo') return { label: 'Bajo Mínimo', class: 'bg-orange-100 text-orange-700' }
  return { label: 'OK', class: 'bg-green-100 text-green-700' }
}

async function cargarDatos() {
  await Promise.all([
    store.fetchExistencias({
      almacen_id: filtroAlmacen.value || undefined,
      item_id: filtroItem.value || undefined,
      incluir_sin_stock: filtroAlmacen.value ? 0 : 1,
    }),
    store.almacenes.length ? Promise.resolve() : store.fetchAlmacenes().catch(() => {}),
  ])
}

onMounted(cargarDatos)

watch([filtroAlmacen, filtroItem], () => {
  cargarDatos()
})

function limpiarFiltros() {
  busqueda.value = ''
  filtroAlmacen.value = ''
  filtroItem.value = ''
  filtroAlerta.value = ''
  router.replace({ name: 'dashboard-inventario-existencias' })
}

function verKardex(e) {
  router.push({
    name: 'dashboard-inventario-movimientos',
    query: {
      item_id: e.item_id,
      ...(e.almacen_id ? { almacen_id: e.almacen_id } : {}),
    },
  })
}

function exportarCsv() {
  const encabezados = ['Codigo', 'Item', 'Familia', 'Unidad', 'Almacen', 'Lote', 'Stock', 'Minimo', 'Alerta']
  const filas = existenciasFiltradas.value.map((e) => [
    e.codigo,
    `"${String(e.item_nombre ?? '').replace(/"/g, '""')}"`,
    `"${String(e.tipo_nombre ?? '').replace(/"/g, '""')}"`,
    e.unidad_medida ?? '',
    `"${String(e.almacen_nombre ?? '').replace(/"/g, '""')}"`,
    e.lote ?? '',
    Number(e.stock ?? 0).toFixed(2),
    Number(e.minimo ?? 0).toFixed(2),
    alertaBadge(e).label,
  ])
  const csv = [encabezados.join(','), ...filas.map((f) => f.join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `existencias-sedede-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <div class="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Existencias de Inventario</h1>
        <p class="text-sm text-gray-500">Stock real por ítem, almacén y lote calculado desde el Kardex oficial</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-if="filtroAlmacen || filtroItem || filtroAlerta || busqueda"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          @click="limpiarFiltros"
        >
          Limpiar filtros
        </button>
        <button
          class="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-green-700"
          @click="exportarCsv"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Exportar CSV
        </button>
      </div>
    </div>

    <div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
      <div class="rounded-lg border-l-4 border-blue-500 bg-white p-4 shadow-sm">
        <p class="text-xs font-semibold uppercase text-gray-500">Ítems distintos</p>
        <p class="text-2xl font-bold text-gray-800">{{ totalItems }}</p>
      </div>
      <div class="rounded-lg border-l-4 border-green-500 bg-white p-4 shadow-sm">
        <p class="text-xs font-semibold uppercase text-gray-500">Filas con Stock</p>
        <p class="text-2xl font-bold text-green-600">{{ conStock }}</p>
      </div>
      <div class="rounded-lg border-l-4 border-red-500 bg-white p-4 shadow-sm">
        <p class="text-xs font-semibold uppercase text-gray-500">Sin Stock</p>
        <p class="text-2xl font-bold text-red-600">{{ sinStock }}</p>
      </div>
      <div class="rounded-lg border-l-4 border-orange-500 bg-white p-4 shadow-sm">
        <p class="text-xs font-semibold uppercase text-gray-500">Bajo Mínimo</p>
        <p class="text-2xl font-bold text-orange-600">{{ bajoMinimo }}</p>
      </div>
    </div>

    <div class="flex flex-col justify-between gap-3 rounded-t-lg border-b border-gray-200 bg-white p-4 shadow-sm md:flex-row">
      <input
        v-model="busqueda"
        type="text"
        placeholder="Buscar por código, ítem, lote o almacén..."
        class="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 md:w-1/3"
      />
      <div class="flex flex-wrap gap-2">
        <select v-model="filtroAlmacen" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
          <option value="">Todos los almacenes</option>
          <option v-for="a in store.almacenes" :key="a.id" :value="String(a.id)">{{ a.nombre }}</option>
        </select>
        <select v-model="filtroAlerta" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
          <option value="">Todas las alertas</option>
          <option value="ok">OK</option>
          <option value="bajo">Bajo Mínimo</option>
          <option value="sin_stock">Sin Stock</option>
        </select>
      </div>
    </div>

    <div class="overflow-x-auto rounded-b-lg bg-white shadow-md">
      <table class="min-w-full leading-normal">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <th class="px-4 py-3 text-left font-semibold">Código</th>
            <th class="px-4 py-3 text-left font-semibold">Ítem</th>
            <th class="px-4 py-3 text-left font-semibold">Almacén</th>
            <th class="px-4 py-3 text-left font-semibold">Lote</th>
            <th class="px-4 py-3 text-right font-semibold">Stock</th>
            <th class="px-4 py-3 text-right font-semibold">Mínimo</th>
            <th class="px-4 py-3 text-center font-semibold">Alerta</th>
            <th class="px-4 py-3 text-center font-semibold">Opciones</th>
          </tr>
        </thead>
        <tbody class="text-sm text-gray-700">
          <tr v-if="store.loading && existenciasFiltradas.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">Calculando existencias desde el Kardex...</td>
          </tr>
          <tr v-else-if="existenciasFiltradas.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">No hay existencias que coincidan con los filtros.</td>
          </tr>
          <tr
            v-for="e in existenciasFiltradas"
            :key="e.clave"
            class="border-b border-gray-100 hover:bg-gray-50"
            :class="e.stock <= 0 && 'opacity-75'"
          >
            <td class="px-4 py-3 font-mono text-xs text-gray-500">{{ e.codigo }}</td>
            <td class="px-4 py-3">
              <div class="font-medium text-gray-900">{{ e.item_nombre }}</div>
              <div class="text-[11px] text-gray-400">{{ e.tipo_nombre }} · {{ e.unidad_medida }}</div>
            </td>
            <td class="px-4 py-3 text-gray-600">
              <div>{{ e.almacen_nombre }}</div>
              <div v-if="e.escenario_nombre" class="text-[11px] font-semibold text-emerald-700">🏟️ {{ e.escenario_nombre }}</div>
            </td>
            <td class="px-4 py-3 text-xs" :class="e.lote ? 'text-gray-600' : 'italic text-gray-400'">
              {{ e.lote ?? '—' }}
            </td>
            <td
              class="px-4 py-3 text-right font-bold"
              :class="e.stock <= 0 ? 'text-red-600' : e.alerta === 'bajo' ? 'text-orange-600' : 'text-gray-800'"
            >
              {{ Number(e.stock ?? 0).toFixed(2) }}
            </td>
            <td class="px-4 py-3 text-right text-gray-500">{{ Number(e.minimo ?? 0).toFixed(2) }}</td>
            <td class="px-4 py-3 text-center">
              <span class="rounded-full px-2 py-1 text-xs font-semibold" :class="alertaBadge(e).class">
                {{ alertaBadge(e).label }}
              </span>
            </td>
            <td class="px-4 py-3 text-center">
              <button
                class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                @click="verKardex(e)"
              >
                Kardex
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-3">
        <span class="text-xs text-gray-500">Mostrando {{ existenciasFiltradas.length }} registros</span>
      </div>
    </div>
  </div>
</template>
