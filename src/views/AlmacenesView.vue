<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInventarioStore } from '../stores/inventario'
import { mensajeDeError } from '../utils/validaciones'

const router = useRouter()
const store = useInventarioStore()

const busqueda = ref('')
const filtroEstado = ref('')
const showModal = ref(false)
const editing = ref(null)
const saving = ref(false)
const errorMsg = ref('')

const form = reactive({
  codigo: '',
  nombre: '',
  descripcion: '',
  ubicacion: '',
  escenario_id: '',
  padre_id: '',
  responsable_id: '',
  es_principal: false,
})

const opcionesPadre = computed(() =>
  store.almacenes.filter((a) => !editing.value || a.id !== editing.value.id)
)

const almacenesFiltrados = computed(() => {
  return store.almacenes.filter((a) => {
    const q = busqueda.value.toLowerCase()
    const coincideBusqueda = !busqueda.value ||
      a.codigo.toLowerCase().includes(q) ||
      a.nombre.toLowerCase().includes(q) ||
      (a.ubicacion ?? '').toLowerCase().includes(q) ||
      (a.escenario?.nombre ?? '').toLowerCase().includes(q)
    const coincideEstado = filtroEstado.value === '' ||
      (filtroEstado.value === 'activo' && a.activo) ||
      (filtroEstado.value === 'inactivo' && !a.activo)
    return coincideBusqueda && coincideEstado
  })
})

onMounted(async () => {
  await Promise.all([
    store.fetchAlmacenes(),
    store.fetchResponsables().catch(() => {}),
    store.fetchEscenarios().catch(() => {}),
  ])
})

function esHijo(almacen) {
  return almacen.padre_id !== null && almacen.padre_id !== undefined
}

function iniciales(nombre) {
  if (!nombre) return '—'
  return nombre.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

function resetForm() {
  form.codigo = ''
  form.nombre = ''
  form.descripcion = ''
  form.ubicacion = ''
  form.escenario_id = ''
  form.padre_id = ''
  form.responsable_id = ''
  form.es_principal = false
}

function openCreateModal() {
  editing.value = null
  errorMsg.value = ''
  resetForm()
  showModal.value = true
}

function openEditModal(almacen) {
  editing.value = almacen
  errorMsg.value = ''
  form.codigo = almacen.codigo
  form.nombre = almacen.nombre
  form.descripcion = almacen.descripcion ?? ''
  form.ubicacion = almacen.ubicacion ?? ''
  form.escenario_id = almacen.escenario_id ?? ''
  form.padre_id = almacen.padre_id ?? ''
  form.responsable_id = almacen.responsable_id ?? ''
  form.es_principal = !!almacen.es_principal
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
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      ubicacion: form.ubicacion.trim() || null,
      escenario_id: form.escenario_id ? Number(form.escenario_id) : null,
      padre_id: form.padre_id ? Number(form.padre_id) : null,
      responsable_id: form.responsable_id ? Number(form.responsable_id) : null,
      es_principal: !!form.es_principal,
    }
    if (editing.value) {
      await store.updateAlmacen(editing.value.id, payload)
    } else {
      await store.addAlmacen(payload)
    }
    closeModal()
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo guardar el almacén')
  } finally {
    saving.value = false
  }
}

async function toggleEstado(almacen) {
  errorMsg.value = ''
  try {
    await store.toggleAlmacenActivo(almacen)
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo actualizar el estado del almacén')
  }
}

function verStock(almacen) {
  router.push({ name: 'dashboard-inventario-existencias', query: { almacen_id: almacen.id } })
}

function verKardex(almacen) {
  router.push({ name: 'dashboard-inventario-movimientos', query: { almacen_id: almacen.id } })
}
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-4">
    <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Catálogo de Almacenes</h1>
        <p class="text-sm text-gray-500">Almacén central, secciones internas y depósitos asignados a escenarios deportivos</p>
      </div>
      <button
        class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow transition hover:bg-blue-700"
        @click="openCreateModal"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        Nuevo Almacén
      </button>
    </div>

    <div v-if="errorMsg && !showModal" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
      {{ errorMsg }}
    </div>

    <div class="flex flex-col justify-between gap-4 rounded-t-lg border-b border-gray-200 bg-white p-4 shadow-sm md:flex-row">
      <input
        v-model="busqueda"
        type="text"
        placeholder="Buscar por código, nombre, ubicación o escenario..."
        class="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 md:w-1/2"
      />
      <select v-model="filtroEstado" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
        <option value="">Todos los estados</option>
        <option value="activo">Activos</option>
        <option value="inactivo">Inactivos</option>
      </select>
    </div>

    <div class="overflow-x-auto rounded-b-lg bg-white shadow-md">
      <table class="min-w-full leading-normal">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <th class="px-4 py-3 text-left font-semibold">Código</th>
            <th class="px-4 py-3 text-left font-semibold">Nombre</th>
            <th class="px-4 py-3 text-left font-semibold">Ubicación / Escenario</th>
            <th class="px-4 py-3 text-left font-semibold">Responsable</th>
            <th class="px-4 py-3 text-center font-semibold">Estado</th>
            <th class="px-4 py-3 text-center font-semibold">Opciones</th>
          </tr>
        </thead>
        <tbody class="text-sm text-gray-700">
          <tr v-if="store.loading && almacenesFiltrados.length === 0">
            <td colspan="6" class="px-4 py-8 text-center text-gray-400">Cargando almacenes...</td>
          </tr>
          <tr v-else-if="almacenesFiltrados.length === 0">
            <td colspan="6" class="px-4 py-8 text-center text-gray-400">No se encontraron almacenes.</td>
          </tr>
          <tr
            v-for="almacen in almacenesFiltrados"
            :key="almacen.id"
            class="border-b border-gray-100 hover:bg-gray-50"
            :class="[
              esHijo(almacen) && 'bg-gray-50/50',
              !almacen.activo && 'opacity-75',
            ]"
          >
            <td class="px-4 py-3 font-mono text-xs text-gray-500">{{ almacen.codigo }}</td>
            <td
              class="px-4 py-3 font-medium text-gray-900"
              :class="esHijo(almacen) && 'border-l-2 border-blue-200 pl-8'"
            >
              <span v-if="esHijo(almacen)" class="mr-2 text-gray-400">↳</span>
              {{ almacen.nombre }}
              <span
                v-if="almacen.es_principal"
                class="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-yellow-700"
              >★ Principal</span>
            </td>
            <td class="px-4 py-3 text-gray-600">
              <div>{{ almacen.ubicacion ?? '—' }}</div>
              <div v-if="almacen.escenario" class="mt-0.5 inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                🏟️ {{ almacen.escenario.nombre }} ({{ almacen.escenario.espacio }})
              </div>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <div
                  class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                  :class="almacen.responsable ? 'bg-blue-500' : 'bg-gray-400'"
                >
                  {{ iniciales(almacen.responsable?.name) }}
                </div>
                <span v-if="almacen.responsable?.name">{{ almacen.responsable.name }}</span>
                <span v-else class="italic text-gray-400">Sin asignar</span>
              </div>
            </td>
            <td class="px-4 py-3 text-center">
              <span
                class="rounded-full px-2 py-1 text-xs font-semibold"
                :class="almacen.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
              >
                {{ almacen.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </td>
            <td class="px-4 py-3 text-center">
              <div class="inline-flex flex-wrap justify-center gap-1.5">
                <button
                  class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                  @click="verStock(almacen)"
                >
                  Stock
                </button>
                <button
                  class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                  @click="verKardex(almacen)"
                >
                  Kardex
                </button>
                <button
                  class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                  @click="openEditModal(almacen)"
                >
                  Editar
                </button>
                <button
                  class="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                  :class="almacen.activo ? 'text-red-600 hover:bg-red-50' : 'text-teal-700 hover:bg-teal-50'"
                  @click="toggleEstado(almacen)"
                >
                  {{ almacen.activo ? 'Desactivar' : 'Reactivar' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-3">
        <span class="text-xs text-gray-500">Mostrando {{ almacenesFiltrados.length }} registros</span>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div class="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
        <h3 class="mb-4 font-display text-lg font-bold text-ink">{{ editing ? 'Editar almacén' : 'Nuevo almacén' }}</h3>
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
              <label class="mb-1 block text-xs font-semibold text-slate-600">Ubicación física</label>
              <input v-model="form.ubicacion" type="text" class="input-field" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Nombre *</label>
            <input v-model="form.nombre" type="text" class="input-field" required />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Escenario Deportivo vinculado (opcional)</label>
            <select v-model="form.escenario_id" class="input-field">
              <option value="">— Ninguno (almacén general o de sede) —</option>
              <option v-for="esc in store.escenarios" :key="esc.id" :value="esc.id">
                {{ esc.nombre }} — {{ esc.espacio }}
              </option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Almacén padre</label>
              <select v-model="form.padre_id" class="input-field">
                <option value="">— Ninguno (raíz) —</option>
                <option v-for="opcion in opcionesPadre" :key="opcion.id" :value="opcion.id">
                  {{ store.almacenRutaCompleta(opcion.id) }}
                </option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Responsable</label>
              <select v-model="form.responsable_id" class="input-field">
                <option value="">— Sin asignar —</option>
                <option v-for="u in store.responsables" :key="u.id" :value="u.id">
                  {{ u.name }} ({{ u.role?.nombre }})
                </option>
              </select>
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Descripción</label>
            <input v-model="form.descripcion" type="text" class="input-field" />
          </div>
          <label class="flex items-center gap-2 text-xs font-medium text-slate-600">
            <input v-model="form.es_principal" type="checkbox" class="rounded border-slate-300" />
            Es el almacén principal de la sede
          </label>
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" class="px-4 py-2 text-sm font-semibold text-slate-500" @click="closeModal">Cancelar</button>
            <button type="submit" :disabled="saving" class="btn-primary">{{ saving ? 'Guardando...' : 'Guardar' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
