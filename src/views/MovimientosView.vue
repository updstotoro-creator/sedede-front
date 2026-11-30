<script setup>
import { reactive, ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInventarioStore } from '../stores/inventario'
import { mensajeDeError } from '../utils/validaciones'

const route = useRoute()
const router = useRouter()
const store = useInventarioStore()

const filtroFecha = ref('')
const filtroTipo = ref('')
const filtroAlmacen = ref(route.query.almacen_id ? String(route.query.almacen_id) : '')
const filtroItem = ref(route.query.item_id ? String(route.query.item_id) : '')
const busqueda = ref('')

const tiposMovimiento = [
  { value: 'ingreso', label: 'Ingreso' },
  { value: 'salida', label: 'Salida' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'ajuste', label: 'Ajuste' },
  { value: 'baja', label: 'Baja' },
]

const motivos = [
  { value: 'compra', label: 'Compra' },
  { value: 'donacion', label: 'Donación' },
  { value: 'devolucion', label: 'Devolución' },
  { value: 'solicitud_material', label: 'Solicitud / Dotación de material' },
  { value: 'merma', label: 'Merma' },
  { value: 'vencimiento', label: 'Vencimiento' },
  { value: 'extravio', label: 'Extravío' },
  { value: 'recuento', label: 'Recuento físico' },
]

const showModal = ref(false)
const saving = ref(false)
const errorMsg = ref('')

const form = reactive({
  tipo: 'ingreso',
  sentido: 'entrada',
  item_id: '',
  almacen_id: '',
  almacen_destino_id: '',
  lote_id: '',
  cantidad: 1,
  motivo: 'compra',
  documento_tipo: 'NOTA_INGRESO',
  documento_numero: '',
  observaciones: '',
})

const itemFormSeleccionado = computed(() =>
  store.items.find((i) => Number(i.id) === Number(form.item_id)) || null
)

const lotesDelItem = computed(() =>
  store.lotes.filter((l) => l.activo && Number(l.item_id) === Number(form.item_id))
)

const almacenesDestino = computed(() =>
  store.almacenes.filter((a) => a.activo && Number(a.id) !== Number(form.almacen_id))
)

const movimientosFiltrados = computed(() => {
  const q = busqueda.value.toLowerCase()
  return store.movimientos.filter((m) => {
    const fechaIso = String(m.fecha ?? '').slice(0, 10)
    const coincideFecha = !filtroFecha.value || fechaIso === filtroFecha.value
    const coincideTipo = !filtroTipo.value || m.tipo === filtroTipo.value
    const coincideAlmacen = !filtroAlmacen.value || String(m.almacen_id) === String(filtroAlmacen.value)
    const coincideItem = !filtroItem.value || String(m.item_id) === String(filtroItem.value)
    const coincideBusqueda = !q ||
      (m.item?.nombre ?? '').toLowerCase().includes(q) ||
      (m.item?.codigo ?? '').toLowerCase().includes(q) ||
      (m.documento_numero ?? '').toLowerCase().includes(q) ||
      (m.referencia_etiqueta ?? '').toLowerCase().includes(q) ||
      (m.observaciones ?? '').toLowerCase().includes(q)
    return coincideFecha && coincideTipo && coincideAlmacen && coincideItem && coincideBusqueda
  })
})

const tipoBadge = (tipo) => {
  const map = {
    ingreso: 'bg-green-100 text-green-700',
    salida: 'bg-red-100 text-red-700',
    transferencia: 'bg-blue-100 text-blue-700',
    ajuste: 'bg-yellow-100 text-yellow-700',
    baja: 'bg-gray-200 text-gray-700',
  }
  return map[tipo] ?? 'bg-slate-100 text-slate-700'
}

const tipoLabel = (tipo) => tiposMovimiento.find((t) => t.value === tipo)?.label ?? tipo

function fmtFechaHora(fecha) {
  if (!fecha) return '—'
  return String(fecha).replace('T', ' ').slice(0, 16)
}

async function cargarMovimientos() {
  await Promise.all([
    store.fetchMovimientos({
      almacen_id: filtroAlmacen.value || undefined,
      item_id: filtroItem.value || undefined,
    }),
    store.almacenes.length ? Promise.resolve() : store.fetchAlmacenes().catch(() => {}),
    store.items.length ? Promise.resolve() : store.fetchItems({ activo: 1 }).catch(() => {}),
    store.lotes.length ? Promise.resolve() : store.fetchLotes({ activo: 1 }).catch(() => {}),
  ])
}

onMounted(cargarMovimientos)

watch([filtroAlmacen, filtroItem], () => {
  cargarMovimientos()
})

watch(() => form.tipo, (val) => {
  if (val === 'ingreso') {
    form.motivo = 'compra'
    form.documento_tipo = 'NOTA_INGRESO'
  } else if (val === 'salida') {
    form.motivo = 'solicitud_material'
    form.documento_tipo = 'NOTA_SALIDA'
  } else if (val === 'transferencia') {
    form.motivo = 'solicitud_material'
    form.documento_tipo = 'NOTA_TRASPASO'
  } else if (val === 'ajuste') {
    form.motivo = 'recuento'
    form.documento_tipo = 'ACTA_AJUSTE'
  } else if (val === 'baja') {
    form.motivo = 'merma'
    form.documento_tipo = 'ACTA_BAJA'
  }
})

function openCreateModal() {
  errorMsg.value = ''
  Object.assign(form, {
    tipo: 'ingreso',
    sentido: 'entrada',
    item_id: store.items[0]?.id ?? '',
    almacen_id: store.almacenes[0]?.id ?? '',
    almacen_destino_id: '',
    lote_id: '',
    cantidad: 1,
    motivo: 'compra',
    documento_tipo: 'NOTA_INGRESO',
    documento_numero: '',
    observaciones: '',
  })
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function submitForm() {
  saving.value = true
  errorMsg.value = ''
  try {
    const payload = {
      tipo: form.tipo,
      item_id: Number(form.item_id),
      almacen_id: Number(form.almacen_id),
      cantidad: Math.abs(Number(form.cantidad)),
      motivo: form.motivo || null,
      documento_tipo: form.documento_tipo.trim() || null,
      documento_numero: form.documento_numero.trim() || null,
      observaciones: form.observaciones.trim() || null,
    }
    if (form.tipo === 'transferencia') {
      payload.almacen_destino_id = Number(form.almacen_destino_id)
    }
    if (form.tipo === 'ajuste') {
      payload.sentido = form.sentido
    }
    if (form.lote_id) {
      payload.lote_id = Number(form.lote_id)
    }

    await store.addMovimiento(payload)
    closeModal()
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo registrar el movimiento')
  } finally {
    saving.value = false
  }
}

function limpiarFiltros() {
  filtroFecha.value = ''
  filtroTipo.value = ''
  filtroAlmacen.value = ''
  filtroItem.value = ''
  busqueda.value = ''
  router.replace({ name: 'dashboard-inventario-movimientos' })
}
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <div class="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Kardex de Movimientos</h1>
        <p class="text-sm text-gray-500">Registro inmutable de entradas, salidas, transferencias y entregas trazables a otros módulos</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-if="filtroAlmacen || filtroItem || filtroFecha || filtroTipo || busqueda"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          @click="limpiarFiltros"
        >
          Limpiar filtros
        </button>
        <button
          class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
          @click="openCreateModal"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          Registrar Movimiento
        </button>
      </div>
    </div>

    <div class="rounded-t-lg border-b border-gray-200 bg-white p-4 shadow-sm">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-4">
        <input v-model="filtroFecha" type="date" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none" />
        <select v-model="filtroTipo" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
          <option value="">Todos los tipos</option>
          <option v-for="t in tiposMovimiento" :key="t.value" :value="t.value">{{ t.label }}</option>
        </select>
        <select v-model="filtroAlmacen" class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none">
          <option value="">Todos los almacenes</option>
          <option v-for="a in store.almacenes" :key="a.id" :value="String(a.id)">{{ a.nombre }}</option>
        </select>
        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar ítem, documento o referencia..."
          class="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
        />
      </div>
    </div>

    <div class="overflow-x-auto rounded-b-lg bg-white shadow-md">
      <table class="min-w-full leading-normal">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <th class="px-4 py-3 text-left font-semibold">Fecha</th>
            <th class="px-4 py-3 text-left font-semibold">Tipo / Motivo</th>
            <th class="px-4 py-3 text-left font-semibold">Ítem / Lote</th>
            <th class="px-4 py-3 text-left font-semibold">Almacén</th>
            <th class="px-4 py-3 text-right font-semibold">Cantidad</th>
            <th class="px-4 py-3 text-left font-semibold">Documento</th>
            <th class="px-4 py-3 text-left font-semibold">Origen / Vínculo</th>
            <th class="px-4 py-3 text-left font-semibold">Usuario</th>
          </tr>
        </thead>
        <tbody class="text-sm text-gray-700">
          <tr v-if="store.loading && movimientosFiltrados.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">Cargando Kardex...</td>
          </tr>
          <tr v-else-if="movimientosFiltrados.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">No hay movimientos registrados para estos filtros.</td>
          </tr>
          <tr
            v-for="mov in movimientosFiltrados"
            :key="mov.id"
            class="border-b border-gray-100 hover:bg-gray-50"
            :class="[
              mov.tipo === 'transferencia' && 'bg-blue-50/30',
              mov.tipo === 'baja' && 'opacity-75',
            ]"
          >
            <td class="whitespace-nowrap px-4 py-3 text-xs text-gray-600">{{ fmtFechaHora(mov.fecha) }}</td>
            <td class="px-4 py-3">
              <span class="rounded-full px-2 py-1 text-xs font-semibold" :class="tipoBadge(mov.tipo)">
                {{ tipoLabel(mov.tipo) }}
              </span>
              <div v-if="mov.motivo" class="mt-0.5 text-[11px] capitalize text-gray-400">{{ mov.motivo.replace(/_/g, ' ') }}</div>
            </td>
            <td class="px-4 py-3">
              <div class="font-medium text-gray-900">{{ mov.item?.nombre ?? '—' }}</div>
              <div class="text-[11px] text-gray-400">
                <span class="font-mono">{{ mov.item?.codigo }}</span>
                <span v-if="mov.lote" class="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">Lote: {{ mov.lote.numero_lote }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-xs text-gray-600">
              {{ mov.almacen?.nombre ?? '—' }}
              <template v-if="mov.contraparte?.almacen && Number(mov.cantidad) < 0">
                <span class="mx-1 text-gray-400">→</span>
                <span class="font-semibold text-blue-700">{{ mov.contraparte.almacen.nombre }}</span>
              </template>
            </td>
            <td
              class="px-4 py-3 text-right font-semibold"
              :class="Number(mov.cantidad) >= 0 ? 'text-green-600' : 'text-red-600'"
            >
              {{ Number(mov.cantidad) >= 0 ? '+' : '' }}{{ Number(mov.cantidad).toFixed(2) }}
              <span class="text-[10px] font-normal text-gray-400">{{ mov.item?.unidad_medida }}</span>
            </td>
            <td class="px-4 py-3 text-xs">
              <div class="font-mono text-gray-700">{{ mov.documento_numero ?? '—' }}</div>
              <div v-if="mov.documento_tipo" class="text-[10px] text-gray-400">{{ mov.documento_tipo }}</div>
            </td>
            <td class="px-4 py-3 text-xs">
              <router-link
                v-if="mov.referencia_etiqueta && mov.referencia_ruta"
                :to="mov.referencia_ruta"
                class="inline-flex items-center rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                🔗 {{ mov.referencia_etiqueta }}
              </router-link>
              <span v-else-if="mov.referencia_etiqueta" class="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                {{ mov.referencia_etiqueta }}
              </span>
              <span v-else class="text-gray-400">{{ mov.observaciones ?? 'Registro directo' }}</span>
            </td>
            <td class="px-4 py-3 text-xs text-gray-600">{{ mov.usuario?.name ?? '—' }}</td>
          </tr>
        </tbody>
      </table>
      <div class="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-3">
        <span class="text-xs text-gray-500">Mostrando {{ movimientosFiltrados.length }} movimientos</span>
      </div>
    </div>

    <div class="mt-4 border-l-4 border-blue-400 bg-blue-50 p-3 text-sm text-blue-800">
      <strong>ℹ️ Nota:</strong> Los movimientos son inmutables. Para corregir un error se debe registrar un nuevo movimiento de tipo <em>ajuste</em>.
    </div>

    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div class="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
        <h3 class="mb-4 font-display text-lg font-bold text-ink">Registrar Movimiento de Inventario</h3>
        <div v-if="errorMsg" class="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {{ errorMsg }}
        </div>
        <form class="space-y-4" @submit.prevent="submitForm">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Tipo *</label>
              <select v-model="form.tipo" class="input-field">
                <option v-for="t in tiposMovimiento" :key="t.value" :value="t.value">{{ t.label }}</option>
              </select>
            </div>
            <div v-if="form.tipo === 'ajuste'">
              <label class="mb-1 block text-xs font-semibold text-slate-600">Sentido del ajuste *</label>
              <select v-model="form.sentido" class="input-field">
                <option value="entrada">Entrada (+)</option>
                <option value="salida">Salida (-)</option>
              </select>
            </div>
            <div v-else>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Motivo *</label>
              <select v-model="form.motivo" class="input-field">
                <option v-for="m in motivos" :key="m.value" :value="m.value">{{ m.label }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Ítem *</label>
            <select v-model="form.item_id" class="input-field" required>
              <option value="" disabled>— Seleccione un ítem —</option>
              <option v-for="it in store.items.filter((i) => i.activo)" :key="it.id" :value="it.id">
                {{ it.codigo }} — {{ it.nombre }} ({{ it.unidad_medida }})
              </option>
            </select>
          </div>

          <div class="grid gap-3" :class="form.tipo === 'transferencia' ? 'grid-cols-2' : 'grid-cols-1'">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">
                {{ form.tipo === 'transferencia' ? 'Almacén Origen *' : 'Almacén *' }}
              </label>
              <select v-model="form.almacen_id" class="input-field" required>
                <option value="" disabled>— Seleccione almacén —</option>
                <option v-for="a in store.almacenes.filter((al) => al.activo)" :key="a.id" :value="a.id">
                  {{ a.codigo }} — {{ a.nombre }}
                </option>
              </select>
            </div>
            <div v-if="form.tipo === 'transferencia'">
              <label class="mb-1 block text-xs font-semibold text-slate-600">Almacén Destino *</label>
              <select v-model="form.almacen_destino_id" class="input-field" required>
                <option value="" disabled>— Seleccione destino —</option>
                <option v-for="a in almacenesDestino" :key="a.id" :value="a.id">
                  {{ a.codigo }} — {{ a.nombre }}
                </option>
              </select>
            </div>
          </div>

          <div v-if="itemFormSeleccionado?.tipo?.controla_lote">
            <label class="mb-1 block text-xs font-semibold text-slate-600">Lote *</label>
            <select v-model="form.lote_id" class="input-field" required>
              <option value="" disabled>— Seleccione lote —</option>
              <option v-for="l in lotesDelItem" :key="l.id" :value="l.id">
                {{ l.numero_lote }} (Vence: {{ l.fecha_vencimiento ? String(l.fecha_vencimiento).slice(0, 10) : 'N/A' }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Cantidad *</label>
              <input v-model.number="form.cantidad" type="number" step="0.01" min="0.01" class="input-field" required />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Tipo Doc.</label>
              <input v-model="form.documento_tipo" type="text" placeholder="NOTA_INGRESO" class="input-field" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">N° Documento</label>
              <input v-model="form.documento_numero" type="text" placeholder="NI-2026-010" class="input-field" />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Observaciones</label>
            <input v-model="form.observaciones" type="text" class="input-field" />
          </div>

          <div class="flex justify-end gap-3 pt-2">
            <button type="button" class="px-4 py-2 text-sm font-semibold text-slate-500" @click="closeModal">Cancelar</button>
            <button type="submit" :disabled="saving" class="btn-primary">{{ saving ? 'Guardando...' : 'Registrar' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
