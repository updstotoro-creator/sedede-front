<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { inventarioService } from '../../services/inventarioService'
import { mensajeDeError } from '../../utils/validaciones'

const props = defineProps({
  modo: {
    type: String,
    required: true, // 'tramite' | 'calendario'
  },
  entidadId: {
    type: [Number, String],
    required: true,
  },
  titulo: {
    type: String,
    default: 'Almacenes y Dotación de Material Deportivo',
  },
  mostrarBotonVolcar: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['updated', 'resumen-verificacion'])
const auth = useAuthStore()

const lineas = ref([])
const almacenes = ref([])
const items = ref([])
const lotes = ref([])
const saldoActual = ref(null)
const loading = ref(false)
const processingId = ref(null)
const errorMsg = ref('')

const devolviendoLineaId = ref(null)
const cantidadDevolver = ref(1)

const form = reactive({
  item_id: '',
  almacen_id: '',
  lote_id: '',
  cantidad_solicitada: 1,
  observaciones: '',
})

const puedeVerAlmacen = computed(() =>
  auth.can('almacenes.ver') || auth.can('almacenes.ver_stock') || ['admin', 'sedede', 'encargado_inventarios'].includes(auth.user?.role?.nombre)
)
const puedeEntregar = computed(() =>
  auth.can('almacenes.registrar_salida') || ['admin', 'sedede', 'encargado_inventarios'].includes(auth.user?.role?.nombre)
)
const puedeDevolver = computed(() =>
  auth.can('almacenes.registrar_entrada') || ['admin', 'sedede', 'encargado_inventarios'].includes(auth.user?.role?.nombre)
)

const itemSeleccionado = computed(() =>
  items.value.find((i) => Number(i.id) === Number(form.item_id)) || null
)

const lotesItem = computed(() =>
  lotes.value.filter((l) => l.activo && Number(l.item_id) === Number(form.item_id))
)

async function cargarLineas() {
  if (!props.entidadId) return
  loading.value = true
  errorMsg.value = ''
  try {
    lineas.value = props.modo === 'tramite'
      ? await inventarioService.listTramiteMateriales(props.entidadId)
      : await inventarioService.listCalendarioMateriales(props.entidadId)
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudieron cargar los materiales del almacén')
  } finally {
    loading.value = false
  }
}

async function cargarCatalogos() {
  if (!puedeVerAlmacen.value) return
  try {
    const [almRes, itemRes, loteRes] = await Promise.all([
      inventarioService.listAlmacenes({ activo: 1 }),
      inventarioService.listItems({ activo: 1 }),
      inventarioService.listLotes({ activo: 1 }),
    ])
    almacenes.value = almRes
    items.value = itemRes
    lotes.value = loteRes
    if (!form.almacen_id && almRes.length) form.almacen_id = almRes[0].id
    if (!form.item_id && itemRes.length) form.item_id = itemRes[0].id
  } catch {
    // El rol actual puede no tener permisos de catálogo completo; se mantiene listado
  }
}

async function consultarSaldo() {
  if (!form.item_id || !form.almacen_id || !puedeVerAlmacen.value) {
    saldoActual.value = null
    return
  }
  try {
    const res = await inventarioService.getSaldoItem(Number(form.item_id), Number(form.almacen_id))
    saldoActual.value = Number(res?.saldo ?? 0)
  } catch {
    saldoActual.value = null
  }
}

watch(() => [form.item_id, form.almacen_id], consultarSaldo)
watch(() => props.entidadId, cargarLineas)

onMounted(async () => {
  await Promise.all([cargarLineas(), cargarCatalogos()])
  await consultarSaldo()
})

async function agregarLinea() {
  errorMsg.value = ''
  processingId.value = 'nuevo'
  try {
    const payload = {
      item_id: Number(form.item_id),
      almacen_id: Number(form.almacen_id),
      lote_id: form.lote_id ? Number(form.lote_id) : null,
      cantidad_solicitada: Number(form.cantidad_solicitada),
      observaciones: form.observaciones.trim() || null,
    }
    if (props.modo === 'tramite') {
      await inventarioService.addTramiteMaterial(props.entidadId, payload)
    } else {
      await inventarioService.addCalendarioMaterial(props.entidadId, payload)
    }
    form.cantidad_solicitada = 1
    form.observaciones = ''
    form.lote_id = ''
    await cargarLineas()
    emit('updated')
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo agregar la solicitud de material')
  } finally {
    processingId.value = null
  }
}

async function entregar(linea) {
  errorMsg.value = ''
  processingId.value = linea.id
  try {
    if (props.modo === 'tramite') {
      await inventarioService.entregarTramiteMaterial(props.entidadId, linea.id, {})
    } else {
      await inventarioService.asignarCalendarioMaterial(props.entidadId, linea.id, {})
    }
    await Promise.all([cargarLineas(), consultarSaldo()])
    emit('updated')
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo registrar la salida desde almacén')
  } finally {
    processingId.value = null
  }
}

function abrirDevolucion(linea) {
  devolviendoLineaId.value = linea.id
  cantidadDevolver.value = Number(linea.cantidad_entregada || linea.cantidad_solicitada)
}

async function confirmarDevolucion(linea) {
  errorMsg.value = ''
  processingId.value = linea.id
  try {
    const payload = { cantidad_devuelta: Number(cantidadDevolver.value) }
    if (props.modo === 'tramite') {
      await inventarioService.devolverTramiteMaterial(props.entidadId, linea.id, payload)
    } else {
      await inventarioService.devolverCalendarioMaterial(props.entidadId, linea.id, payload)
    }
    devolviendoLineaId.value = null
    await Promise.all([cargarLineas(), consultarSaldo()])
    emit('updated')
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo registrar la devolución al almacén')
  } finally {
    processingId.value = null
  }
}

async function quitar(linea) {
  errorMsg.value = ''
  processingId.value = linea.id
  try {
    if (props.modo === 'tramite') {
      await inventarioService.deleteTramiteMaterial(props.entidadId, linea.id)
    } else {
      await inventarioService.deleteCalendarioMaterial(props.entidadId, linea.id)
    }
    await cargarLineas()
    emit('updated')
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo quitar la línea')
  } finally {
    processingId.value = null
  }
}

function volcarResumen() {
  if (lineas.value.length === 0) {
    emit(
      'resumen-verificacion',
      'Se verificó en almacenes la disponibilidad para la solicitud sin entregas en especie pendientes.'
    )
    return
  }
  const detalle = lineas.value
    .map((l) => `${Number(l.cantidad_entregada || l.cantidad_solicitada)} ${l.item?.unidad_medida ?? 'unid.'} de ${l.item?.nombre} (${l.almacen?.nombre}) [${l.estado.toUpperCase()}]`)
    .join('; ')
  emit('resumen-verificacion', `Verificación en Almacenes SEDEDE: ${detalle}.`)
}

const badgeEstado = (estado) => ({
  pendiente: 'bg-amber-100 text-amber-800',
  entregado: 'bg-emerald-100 text-emerald-800',
  devuelto: 'bg-blue-100 text-blue-800',
  parcial: 'bg-indigo-100 text-indigo-800',
}[estado] ?? 'bg-slate-100 text-slate-700')
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h5 class="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <span>📦</span>
          <span>{{ titulo }}</span>
        </h5>
        <p class="text-[11px] text-slate-500">
          Consulta stock en vivo y registra salidas o devoluciones reales en el Kardex de Almacenes.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          v-if="mostrarBotonVolcar"
          type="button"
          class="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
          @click="volcarResumen"
        >
          📋 Volcar resumen al acta
        </button>
        <router-link
          to="/dashboard/inventario/existencias"
          class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
        >
          Ver Inventario →
        </router-link>
      </div>
    </div>

    <div v-if="errorMsg" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
      {{ errorMsg }}
    </div>

    <!-- Formulario para añadir requerimiento desde almacén -->
    <div v-if="puedeVerAlmacen && items.length > 0 && almacenes.length > 0" class="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-12">
      <div class="sm:col-span-4">
        <label class="mb-0.5 block text-[10px] font-semibold uppercase text-slate-500">Ítem de Almacén</label>
        <select v-model="form.item_id" class="input-field py-1.5 text-xs">
          <option v-for="it in items" :key="it.id" :value="it.id">{{ it.codigo }} — {{ it.nombre }}</option>
        </select>
      </div>
      <div class="sm:col-span-3">
        <label class="mb-0.5 block text-[10px] font-semibold uppercase text-slate-500">
          Almacén
          <span v-if="saldoActual !== null" class="ml-1 font-mono" :class="saldoActual > 0 ? 'text-emerald-700' : 'text-red-600'">
            (Disp: {{ saldoActual }})
          </span>
        </label>
        <select v-model="form.almacen_id" class="input-field py-1.5 text-xs">
          <option v-for="al in almacenes" :key="al.id" :value="al.id">{{ al.nombre }}</option>
        </select>
      </div>
      <div v-if="itemSeleccionado?.tipo?.controla_lote" class="sm:col-span-2">
        <label class="mb-0.5 block text-[10px] font-semibold uppercase text-slate-500">Lote</label>
        <select v-model="form.lote_id" class="input-field py-1.5 text-xs">
          <option value="">FEFO auto</option>
          <option v-for="l in lotesItem" :key="l.id" :value="l.id">{{ l.numero_lote }}</option>
        </select>
      </div>
      <div :class="itemSeleccionado?.tipo?.controla_lote ? 'sm:col-span-1' : 'sm:col-span-2'">
        <label class="mb-0.5 block text-[10px] font-semibold uppercase text-slate-500">Cant.</label>
        <input v-model.number="form.cantidad_solicitada" type="number" min="0.01" step="0.01" class="input-field py-1.5 text-xs" />
      </div>
      <div :class="itemSeleccionado?.tipo?.controla_lote ? 'sm:col-span-2' : 'sm:col-span-3'" class="flex items-end">
        <button
          type="button"
          :disabled="processingId === 'nuevo' || !form.item_id || !form.almacen_id"
          class="w-full rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-900 disabled:opacity-50"
          @click="agregarLinea"
        >
          {{ processingId === 'nuevo' ? 'Agregando...' : '+ Añadir' }}
        </button>
      </div>
    </div>

    <!-- Listado de materiales vinculados -->
    <div v-if="loading" class="py-3 text-center text-xs text-slate-400">Cargando materiales...</div>
    <div v-else-if="lineas.length === 0" class="rounded-lg border border-dashed border-slate-200 bg-white py-3 text-center text-xs text-slate-400">
      No hay materiales de almacén asignados todavía.
    </div>
    <div v-else class="space-y-2">
      <div
        v-for="l in lineas"
        :key="l.id"
        class="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-[11px] font-bold text-slate-500">{{ l.item?.codigo }}</span>
            <span class="font-bold text-slate-900">{{ l.item?.nombre }}</span>
            <span class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" :class="badgeEstado(l.estado)">
              {{ l.estado }}
            </span>
          </div>
          <div class="mt-0.5 text-[11px] text-slate-500">
            Almacén: <strong>{{ l.almacen?.nombre }}</strong>
            · Solicitado: <strong>{{ Number(l.cantidad_solicitada) }}</strong> {{ l.item?.unidad_medida }}
            <span v-if="Number(l.cantidad_entregada) > 0"> · Entregado: <strong>{{ Number(l.cantidad_entregada) }}</strong></span>
            <span v-if="Number(l.cantidad_devuelta) > 0"> · Devuelto: <strong>{{ Number(l.cantidad_devuelta) }}</strong></span>
            <span v-if="l.lote"> · Lote: <span class="font-mono">{{ l.lote.numero_lote }}</span></span>
            <span v-if="l.estado === 'pendiente' && l.stock_disponible !== undefined" class="ml-1 font-mono" :class="l.stock_disponible >= l.cantidad_solicitada ? 'text-emerald-700' : 'text-red-600'">
              (Stock actual: {{ l.stock_disponible }})
            </span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            v-if="l.estado === 'pendiente' && puedeEntregar"
            type="button"
            :disabled="processingId === l.id"
            class="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            @click="entregar(l)"
          >
            {{ processingId === l.id ? 'Procesando...' : '✓ Entregar desde Almacén' }}
          </button>
          <button
            v-if="l.estado === 'entregado' && puedeDevolver && devolviendoLineaId !== l.id"
            type="button"
            class="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
            @click="abrirDevolucion(l)"
          >
            ↩ Devolver
          </button>
          <template v-if="devolviendoLineaId === l.id">
            <input v-model.number="cantidadDevolver" type="number" min="0.01" :max="Number(l.cantidad_entregada)" step="0.01" class="w-20 rounded border px-1.5 py-1 text-xs" />
            <button type="button" class="rounded bg-blue-600 px-2 py-1 text-[11px] font-bold text-white" @click="confirmarDevolucion(l)">Confirmar</button>
            <button type="button" class="rounded bg-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700" @click="devolviendoLineaId = null">✕</button>
          </template>
          <button
            v-if="l.estado === 'pendiente'"
            type="button"
            :disabled="processingId === l.id"
            class="rounded border border-red-200 bg-white px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
            @click="quitar(l)"
          >
            Quitar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
