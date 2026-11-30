<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInventarioStore } from '../stores/inventario'
import { mensajeDeError } from '../utils/validaciones'

const router = useRouter()
const store = useInventarioStore()

const UNIDADES = [
  'unidad', 'caja', 'par', 'juego', 'docena', 'paquete',
  'kilogramo', 'gramo', 'litro', 'mililitro', 'metro', 'rollo',
]

const busqueda = ref('')
const filtroTipo = ref('')
const filtroEstado = ref('')
const showModal = ref(false)
const editing = ref(null)
const saving = ref(false)
const errorMsg = ref('')

const form = reactive({
  codigo: '',
  nombre: '',
  descripcion: '',
  tipo_item_id: '',
  unidad_medida: 'unidad',
  stock_minimo: 0,
})

const tiposActivos = computed(() => store.tiposItem.filter((t) => t.activo))

const itemsFiltrados = computed(() => {
  const q = busqueda.value.toLowerCase()
  return store.items.filter((i) => {
    const okQ = !q || i.codigo.toLowerCase().includes(q) || i.nombre.toLowerCase().includes(q)
    const okTipo = !filtroTipo.value || Number(i.tipo_item_id) === Number(filtroTipo.value)
    const okEstado = filtroEstado.value === '' ||
      (filtroEstado.value === 'activo' && i.activo) ||
      (filtroEstado.value === 'inactivo' && !i.activo)
    return okQ && okTipo && okEstado
  })
})

onMounted(async () => {
  await Promise.all([store.fetchItems(), store.fetchTiposItem()])
})

function openCreateModal() {
  editing.value = null
  errorMsg.value = ''
  Object.assign(form, {
    codigo: '',
    nombre: '',
    descripcion: '',
    tipo_item_id: tiposActivos.value[0]?.id ?? '',
    unidad_medida: 'unidad',
    stock_minimo: 0,
  })
  showModal.value = true
}

function openEditModal(item) {
  editing.value = item
  errorMsg.value = ''
  Object.assign(form, {
    codigo: item.codigo,
    nombre: item.nombre,
    descripcion: item.descripcion ?? '',
    tipo_item_id: item.tipo_item_id,
    unidad_medida: item.unidad_medida,
    stock_minimo: Number(item.stock_minimo ?? 0),
  })
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editing.value = null
}

async function submitForm() {
  saving.value = true
  errorMsg.value = ''
  try {
    const payload = {
      ...form,
      tipo_item_id: Number(form.tipo_item_id),
      stock_minimo: Number(form.stock_minimo || 0),
    }
    if (editing.value) {
      await store.updateItem(editing.value.id, payload)
    } else {
      await store.addItem(payload)
    }
    closeModal()
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo guardar el ítem')
  } finally {
    saving.value = false
  }
}

async function toggleEstado(item) {
  errorMsg.value = ''
  try {
    await store.toggleItemActivo(item)
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo cambiar el estado del ítem')
  }
}

function verExistencias(item) {
  router.push({ name: 'dashboard-inventario-existencias', query: { item_id: item.id } })
}

function verKardex(item) {
  router.push({ name: 'dashboard-inventario-movimientos', query: { item_id: item.id } })
}
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-4">
    <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Catálogo de Ítems</h1>
        <p class="text-sm text-gray-500">Artículos oficiales del inventario SEDEDE que ingresan a almacenes y se distribuyen a módulos</p>
      </div>
      <button
        class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
        @click="openCreateModal"
      >
        + Nuevo Ítem
      </button>
    </div>

    <div v-if="errorMsg && !showModal" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
      {{ errorMsg }}
    </div>

    <div class="flex flex-col justify-between gap-3 rounded-t-lg border-b border-gray-200 bg-white p-4 shadow-sm md:flex-row">
      <input
        v-model="busqueda"
        type="text"
        placeholder="Buscar por código o nombre..."
        class="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 md:w-1/3"
      />
      <div class="flex flex-wrap gap-3">
        <select v-model="filtroTipo" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
          <option value="">Todas las familias</option>
          <option v-for="t in store.tiposItem" :key="t.id" :value="t.id">{{ t.nombre }}</option>
        </select>
        <select v-model="filtroEstado" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
        </select>
      </div>
    </div>

    <div class="overflow-x-auto rounded-b-lg bg-white shadow-md">
      <table class="min-w-full leading-normal">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <th class="px-4 py-3 text-left font-semibold">Código</th>
            <th class="px-4 py-3 text-left font-semibold">Artículo</th>
            <th class="px-4 py-3 text-left font-semibold">Familia</th>
            <th class="px-4 py-3 text-center font-semibold">Unidad</th>
            <th class="px-4 py-3 text-right font-semibold">Stock Mín.</th>
            <th class="px-4 py-3 text-center font-semibold">Control Lote</th>
            <th class="px-4 py-3 text-center font-semibold">Estado</th>
            <th class="px-4 py-3 text-center font-semibold">Opciones</th>
          </tr>
        </thead>
        <tbody class="text-sm text-gray-700">
          <tr v-if="store.loading && itemsFiltrados.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">Cargando catálogo de ítems...</td>
          </tr>
          <tr v-else-if="itemsFiltrados.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">No hay ítems que coincidan con los filtros.</td>
          </tr>
          <tr v-for="item in itemsFiltrados" :key="item.id" class="border-b border-gray-100 hover:bg-gray-50" :class="!item.activo && 'opacity-70'">
            <td class="px-4 py-3 font-mono text-xs text-gray-500">{{ item.codigo }}</td>
            <td class="px-4 py-3 font-medium text-gray-900">{{ item.nombre }}</td>
            <td class="px-4 py-3 text-xs text-gray-600">{{ item.tipo?.nombre ?? '—' }}</td>
            <td class="px-4 py-3 text-center text-xs uppercase text-gray-600">{{ item.unidad_medida }}</td>
            <td class="px-4 py-3 text-right font-mono text-xs text-gray-600">{{ Number(item.stock_minimo ?? 0).toFixed(2) }}</td>
            <td class="px-4 py-3 text-center">
              <span v-if="item.tipo?.controla_lote" class="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                Lote{{ item.tipo?.controla_vencimiento ? ' + Venc.' : '' }}
              </span>
              <span v-else class="text-xs text-gray-400">Estándar</span>
            </td>
            <td class="px-4 py-3 text-center">
              <span
                class="rounded-full px-2 py-1 text-xs font-semibold"
                :class="item.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ item.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </td>
            <td class="px-4 py-3 text-center">
              <div class="inline-flex flex-wrap justify-center gap-1.5">
                <button class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50" @click="verExistencias(item)">Stock</button>
                <button class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50" @click="verKardex(item)">Kardex</button>
                <button class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50" @click="openEditModal(item)">Editar</button>
                <button
                  class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                  :class="item.activo ? 'text-red-600 hover:bg-red-50' : 'text-teal-700 hover:bg-teal-50'"
                  @click="toggleEstado(item)"
                >
                  {{ item.activo ? 'Desactivar' : 'Reactivar' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div class="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h3 class="mb-4 font-display text-lg font-bold text-ink">{{ editing ? 'Editar ítem' : 'Nuevo ítem de inventario' }}</h3>
        <div v-if="errorMsg" class="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {{ errorMsg }}
        </div>
        <form class="space-y-4" @submit.prevent="submitForm">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Código *</label>
              <input v-model="form.codigo" type="text" class="input-field" required />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Unidad *</label>
              <select v-model="form.unidad_medida" class="input-field">
                <option v-for="u in UNIDADES" :key="u" :value="u">{{ u }}</option>
              </select>
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Nombre *</label>
            <input v-model="form.nombre" type="text" class="input-field" required />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Familia / Tipo *</label>
              <select v-model="form.tipo_item_id" class="input-field" required>
                <option v-for="t in tiposActivos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Stock Mínimo</label>
              <input v-model.number="form.stock_minimo" type="number" min="0" step="0.01" class="input-field" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Descripción</label>
            <input v-model="form.descripcion" type="text" class="input-field" />
          </div>
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" class="px-4 py-2 text-sm font-semibold text-slate-500" @click="closeModal">Cancelar</button>
            <button type="submit" :disabled="saving" class="btn-primary">{{ saving ? 'Guardando...' : 'Guardar' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
