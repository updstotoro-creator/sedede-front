<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { busService } from '../services/busService'
import { asociacionService } from '../services/asociacionService'
import PasswordRequisitos from '../components/common/PasswordRequisitos.vue'
import { bloquearTeclasNoImporte, formatoFecha, hoyISO, soloFecha } from '../utils/validaciones'

const auth = useAuthStore()
const roleName = computed(() => auth.user?.role?.nombre || '')
const isChofer = computed(() => roleName.value === 'chofer')
const canManage = computed(() => ['admin', 'sedede', 'personal_sedede'].includes(roleName.value))
const canEditPresupuesto = computed(() => ['admin', 'sedede', 'encargado_contable'].includes(roleName.value))
const canCreateChofer = computed(() => ['admin', 'sedede'].includes(roleName.value))
const canRegisterGasto = computed(() => isChofer.value || canManage.value || roleName.value === 'encargado_contable')
const canRegisterMantenimiento = computed(() => isChofer.value || canManage.value)

const activeTab = ref('bitacoras')
const isLoading = ref(true)
const errorMessage = ref('')
const feedbackMessage = ref('')

const resumen = ref(null)
const buses = ref([])
const choferes = ref([])
const asociaciones = ref([])
const bitacoras = ref([])
const gastos = ref([])
const mantenimientos = ref([])
const tramitesTransporte = ref([])

const filtros = reactive({
  fecha_desde: `${new Date().getFullYear()}-01-01`,
  fecha_hasta: `${new Date().getFullYear()}-12-31`,
  bus_id: '',
  chofer_id: '',
  estado: '',
  categoria: '',
  q: '',
})

const tabsDisponibles = computed(() => {
  if (isChofer.value) {
    return [
      { id: 'bitacoras', label: 'Mis Bitácoras y Viajes' },
      { id: 'gastos', label: 'Mis Gastos de Viaje' },
      { id: 'mantenimientos', label: 'Mantenimiento de Buses' },
    ]
  }
  return [
    { id: 'bitacoras', label: 'Bitácoras (Rango de Fechas)' },
    { id: 'flota', label: 'Flota Propia SEDEDE' },
    { id: 'gastos', label: 'Gastos y Combustible' },
    { id: 'mantenimientos', label: 'Mantenimientos' },
    { id: 'choferes', label: 'Choferes' },
  ]
})

const presupuesto = computed(() => resumen.value?.presupuesto_combustible || null)
const tramitesPendientesBus = computed(() =>
  tramitesTransporte.value.filter((t) => !t.bitacora_bus || t.bitacora_bus.estado === 'Cancelado'),
)

function money(val) {
  return Number(val || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function showFeedback(msg) {
  feedbackMessage.value = msg
  setTimeout(() => {
    if (feedbackMessage.value === msg) feedbackMessage.value = ''
  }, 5000)
}

function extraerError(e, fallback) {
  const errors = e?.response?.data?.errors
  if (errors) {
    const first = Object.values(errors).flat()[0]
    if (first) return first
  }
  return e?.response?.data?.error || e?.response?.data?.message || fallback
}

async function loadAll() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const rangoParams = {
      fecha_desde: filtros.fecha_desde || undefined,
      fecha_hasta: filtros.fecha_hasta || undefined,
      bus_id: filtros.bus_id || undefined,
      chofer_id: filtros.chofer_id || undefined,
      estado: filtros.estado || undefined,
      q: filtros.q || undefined,
    }

    const [resData, busesData, choferesData, bitacorasData, gastosData, mantData, asocData, tramitesData] =
      await Promise.all([
        busService.resumen({
          gestion: new Date().getFullYear(),
          fecha_desde: filtros.fecha_desde || undefined,
          fecha_hasta: filtros.fecha_hasta || undefined,
        }),
        busService.listBuses(),
        busService.listChoferes(),
        busService.listBitacoras(rangoParams),
        busService.listGastos({
          fecha_desde: filtros.fecha_desde || undefined,
          fecha_hasta: filtros.fecha_hasta || undefined,
          bus_id: filtros.bus_id || undefined,
          categoria: filtros.categoria || undefined,
        }),
        busService.listMantenimientos({
          fecha_desde: filtros.fecha_desde || undefined,
          fecha_hasta: filtros.fecha_hasta || undefined,
          bus_id: filtros.bus_id || undefined,
        }),
        asociacionService.list().catch(() => []),
        isChofer.value ? Promise.resolve([]) : busService.listTramitesTransporte().catch(() => []),
      ])

    resumen.value = resData
    buses.value = busesData
    choferes.value = choferesData
    bitacoras.value = bitacorasData
    gastos.value = gastosData
    mantenimientos.value = mantData
    asociaciones.value = asocData
    tramitesTransporte.value = tramitesData
  } catch (e) {
    errorMessage.value = extraerError(e, 'No se pudo cargar la información del módulo de buses.')
  } finally {
    isLoading.value = false
  }
}

async function aplicarFiltros() {
  await loadAll()
}

function limpiarFiltros() {
  filtros.fecha_desde = `${new Date().getFullYear()}-01-01`
  filtros.fecha_hasta = `${new Date().getFullYear()}-12-31`
  filtros.bus_id = ''
  filtros.chofer_id = ''
  filtros.estado = ''
  filtros.categoria = ''
  filtros.q = ''
  loadAll()
}

// ---------- MODAL: BUS ----------
const showBusModal = ref(false)
const savingBus = ref(false)
const busError = ref('')
const editingBusId = ref(null)
const busForm = reactive({
  codigo_interno: '',
  placa: '',
  marca: '',
  modelo: '',
  anio: new Date().getFullYear(),
  capacidad_pasajeros: 40,
  tipo_combustible: 'Diesel',
  kilometraje_actual: 0,
  estado: 'Operativo',
  chofer_predeterminado_id: '',
  soat_vencimiento: '',
  inspeccion_tecnica_vencimiento: '',
  observaciones: '',
})

function openCreateBus() {
  editingBusId.value = null
  Object.assign(busForm, {
    codigo_interno: '',
    placa: '',
    marca: '',
    modelo: '',
    anio: new Date().getFullYear(),
    capacidad_pasajeros: 40,
    tipo_combustible: 'Diesel',
    kilometraje_actual: 0,
    estado: 'Operativo',
    chofer_predeterminado_id: choferes.value[0]?.id || '',
    soat_vencimiento: '',
    inspeccion_tecnica_vencimiento: '',
    observaciones: '',
  })
  busError.value = ''
  showBusModal.value = true
}

function openEditBus(b) {
  editingBusId.value = b.id
  Object.assign(busForm, {
    codigo_interno: b.codigo_interno || '',
    placa: b.placa || '',
    marca: b.marca || '',
    modelo: b.modelo || '',
    anio: b.anio || new Date().getFullYear(),
    capacidad_pasajeros: b.capacidad_pasajeros || 40,
    tipo_combustible: b.tipo_combustible || 'Diesel',
    kilometraje_actual: b.kilometraje_actual || 0,
    estado: b.estado || 'Operativo',
    chofer_predeterminado_id: b.chofer_predeterminado_id || '',
    soat_vencimiento: soloFecha(b.soat_vencimiento),
    inspeccion_tecnica_vencimiento: soloFecha(b.inspeccion_tecnica_vencimiento),
    observaciones: b.observaciones || '',
  })
  busError.value = ''
  showBusModal.value = true
}

async function guardarBus() {
  savingBus.value = true
  busError.value = ''
  try {
    const payload = {
      ...busForm,
      chofer_predeterminado_id: busForm.chofer_predeterminado_id ? Number(busForm.chofer_predeterminado_id) : null,
      soat_vencimiento: busForm.soat_vencimiento || null,
      inspeccion_tecnica_vencimiento: busForm.inspeccion_tecnica_vencimiento || null,
    }
    if (editingBusId.value) {
      await busService.updateBus(editingBusId.value, payload)
      showFeedback('Bus actualizado correctamente.')
    } else {
      await busService.createBus(payload)
      showFeedback('Bus registrado en la flota propia del SEDEDE.')
    }
    showBusModal.value = false
    await loadAll()
  } catch (e) {
    busError.value = extraerError(e, 'No se pudo guardar el bus.')
  } finally {
    savingBus.value = false
  }
}

// ---------- MODAL: BITACORA ----------
const showBitacoraModal = ref(false)
const savingBitacora = ref(false)
const bitacoraError = ref('')
const editingBitacoraId = ref(null)
const bitacoraForm = reactive({
  bus_id: '',
  chofer_id: '',
  tramite_id: '',
  asociacion_id: '',
  seleccion_nombre: '',
  fecha_salida: hoyISO(),
  fecha_retorno: hoyISO(),
  origen: 'Sucre',
  destino: '',
  trayecto_detalle: '',
  cantidad_pasajeros: '',
  km_salida: '',
  combustible_apoyado_bs: '',
  combustible_litros: '',
  estado: 'Programado',
  observaciones: '',
})

function onBusSelectionChange() {
  const b = buses.value.find((item) => Number(item.id) === Number(bitacoraForm.bus_id))
  if (b) {
    if (b.chofer_predeterminado_id && !editingBitacoraId.value) {
      bitacoraForm.chofer_id = b.chofer_predeterminado_id
    }
    if (!bitacoraForm.km_salida) {
      bitacoraForm.km_salida = b.kilometraje_actual ?? 0
    }
  }
}

function openCreateBitacora(tramite = null) {
  editingBitacoraId.value = null
  const primerBus = buses.value.find((b) => b.activo && b.estado !== 'Fuera de Servicio') || buses.value[0]
  const dt = tramite?.datos_transporte || {}
  Object.assign(bitacoraForm, {
    bus_id: primerBus?.id || '',
    chofer_id: primerBus?.chofer_predeterminado_id || choferes.value[0]?.id || '',
    tramite_id: tramite?.id || '',
    asociacion_id: tramite?.asociacion_id || '',
    seleccion_nombre:
      dt.seleccion_nombre ||
      (tramite ? `${tramite.asociacion?.nombre || 'Selección'} — ${tramite.evento_nombre}` : ''),
    fecha_salida: dt.fecha_salida || soloFecha(tramite?.fecha_evento) || hoyISO(),
    fecha_retorno: dt.fecha_retorno || soloFecha(tramite?.fecha_evento) || hoyISO(),
    origen: dt.origen || 'Sucre',
    destino: dt.destino || '',
    trayecto_detalle: dt.trayecto_detalle || '',
    cantidad_pasajeros: dt.cantidad_pasajeros || '',
    km_salida: primerBus?.kilometraje_actual ?? 0,
    combustible_apoyado_bs: tramite ? (tramite.monto_aprobado ?? tramite.monto_solicitado ?? 0) : '',
    combustible_litros: dt.litros_estimados || '',
    estado: 'Programado',
    observaciones: tramite ? `Asignado desde trámite ${tramite.codigo_tramite}` : '',
  })
  bitacoraError.value = ''
  showBitacoraModal.value = true
}

function openEditBitacora(item) {
  editingBitacoraId.value = item.id
  Object.assign(bitacoraForm, {
    bus_id: item.bus_id,
    chofer_id: item.chofer_id,
    tramite_id: item.tramite_id || '',
    asociacion_id: item.asociacion_id || '',
    seleccion_nombre: item.seleccion_nombre || '',
    fecha_salida: soloFecha(item.fecha_salida),
    fecha_retorno: soloFecha(item.fecha_retorno),
    origen: item.origen || 'Sucre',
    destino: item.destino || '',
    trayecto_detalle: item.trayecto_detalle || '',
    cantidad_pasajeros: item.cantidad_pasajeros || '',
    km_salida: item.km_salida ?? '',
    combustible_apoyado_bs: item.combustible_apoyado_bs ?? 0,
    combustible_litros: item.combustible_litros ?? '',
    estado: item.estado || 'Programado',
    observaciones: item.observaciones || '',
  })
  bitacoraError.value = ''
  showBitacoraModal.value = true
}

async function guardarBitacora() {
  savingBitacora.value = true
  bitacoraError.value = ''
  try {
    const payload = {
      ...bitacoraForm,
      bus_id: Number(bitacoraForm.bus_id),
      chofer_id: bitacoraForm.chofer_id ? Number(bitacoraForm.chofer_id) : null,
      tramite_id: bitacoraForm.tramite_id ? Number(bitacoraForm.tramite_id) : null,
      asociacion_id: bitacoraForm.asociacion_id ? Number(bitacoraForm.asociacion_id) : null,
      cantidad_pasajeros: bitacoraForm.cantidad_pasajeros ? Number(bitacoraForm.cantidad_pasajeros) : null,
      km_salida: bitacoraForm.km_salida !== '' ? Number(bitacoraForm.km_salida) : null,
      combustible_apoyado_bs: bitacoraForm.combustible_apoyado_bs !== '' ? Number(bitacoraForm.combustible_apoyado_bs) : 0,
      combustible_litros: bitacoraForm.combustible_litros !== '' ? Number(bitacoraForm.combustible_litros) : null,
    }
    if (editingBitacoraId.value) {
      await busService.updateBitacora(editingBitacoraId.value, payload)
      showFeedback('Bitácora actualizada correctamente.')
    } else {
      await busService.createBitacora(payload)
      showFeedback('Bitácora registrada y bus asignado correctamente.')
    }
    showBitacoraModal.value = false
    await loadAll()
  } catch (e) {
    bitacoraError.value = extraerError(e, 'No se pudo registrar la bitácora.')
  } finally {
    savingBitacora.value = false
  }
}

// ---------- MODAL: CIERRE / ESTADO DE VIAJE (CHOFER O SEDEDE) ----------
const showEstadoModal = ref(false)
const savingEstado = ref(false)
const estadoError = ref('')
const estadoTarget = ref(null)
const estadoForm = reactive({
  estado: 'Finalizado',
  km_salida: 0,
  km_llegada: '',
  combustible_litros: '',
  observaciones: '',
})

function openCambiarEstado(item, estadoInicial = null) {
  estadoTarget.value = item
  Object.assign(estadoForm, {
    estado: estadoInicial || (item.estado === 'Programado' ? 'En Ruta' : 'Finalizado'),
    km_salida: item.km_salida ?? item.bus?.kilometraje_actual ?? 0,
    km_llegada: item.km_llegada ?? '',
    combustible_litros: item.combustible_litros ?? '',
    observaciones: item.observaciones || '',
  })
  estadoError.value = ''
  showEstadoModal.value = true
}

async function guardarCambioEstado() {
  if (!estadoTarget.value) return
  savingEstado.value = true
  estadoError.value = ''
  try {
    await busService.cambiarEstadoBitacora(estadoTarget.value.id, {
      estado: estadoForm.estado,
      km_salida: estadoForm.km_salida !== '' ? Number(estadoForm.km_salida) : null,
      km_llegada: estadoForm.km_llegada !== '' ? Number(estadoForm.km_llegada) : null,
      combustible_litros: estadoForm.combustible_litros !== '' ? Number(estadoForm.combustible_litros) : null,
      observaciones: estadoForm.observaciones || null,
    })
    showEstadoModal.value = false
    showFeedback('Estado del viaje actualizado.')
    await loadAll()
  } catch (e) {
    estadoError.value = extraerError(e, 'No se pudo actualizar el estado del viaje.')
  } finally {
    savingEstado.value = false
  }
}

// ---------- MODAL: PRESUPUESTO COMBUSTIBLE ----------
const showPresupuestoModal = ref(false)
const savingPresupuesto = ref(false)
const presupuestoError = ref('')
const presupuestoForm = reactive({
  gestion: new Date().getFullYear(),
  partida_codigo: '34100',
  partida_nombre: 'Combustibles y Lubricantes',
  monto_asignado: 150000,
  observaciones: '',
})

function openPresupuestoModal() {
  Object.assign(presupuestoForm, {
    gestion: presupuesto.value?.gestion || new Date().getFullYear(),
    partida_codigo: presupuesto.value?.partida_codigo || '34100',
    partida_nombre: presupuesto.value?.partida_nombre || 'Combustibles y Lubricantes',
    monto_asignado: presupuesto.value?.monto_asignado ?? 0,
    observaciones: presupuesto.value?.observaciones || '',
  })
  presupuestoError.value = ''
  showPresupuestoModal.value = true
}

async function guardarPresupuesto() {
  savingPresupuesto.value = true
  presupuestoError.value = ''
  try {
    await busService.updatePresupuesto({
      ...presupuestoForm,
      gestion: Number(presupuestoForm.gestion),
      monto_asignado: Number(presupuestoForm.monto_asignado),
    })
    showPresupuestoModal.value = false
    showFeedback('Presupuesto anual de combustible actualizado.')
    await loadAll()
  } catch (e) {
    presupuestoError.value = extraerError(e, 'Error al actualizar el presupuesto.')
  } finally {
    savingPresupuesto.value = false
  }
}

// ---------- MODAL: GASTOS ----------
const showGastoModal = ref(false)
const savingGasto = ref(false)
const gastoError = ref('')
const gastoForm = reactive({
  bus_id: '',
  bitacora_id: '',
  fecha: hoyISO(),
  categoria: 'Combustible',
  descripcion: '',
  litros: '',
  monto_bs: '',
  nro_factura_recibo: '',
  descuenta_presupuesto: false,
  observaciones: '',
})

function openCreateGasto() {
  Object.assign(gastoForm, {
    bus_id: buses.value[0]?.id || '',
    bitacora_id: '',
    fecha: hoyISO(),
    categoria: 'Combustible',
    descripcion: '',
    litros: '',
    monto_bs: '',
    nro_factura_recibo: '',
    descuenta_presupuesto: false,
    observaciones: '',
  })
  gastoError.value = ''
  showGastoModal.value = true
}

async function guardarGasto() {
  savingGasto.value = true
  gastoError.value = ''
  try {
    await busService.createGasto({
      ...gastoForm,
      bus_id: Number(gastoForm.bus_id),
      bitacora_id: gastoForm.bitacora_id ? Number(gastoForm.bitacora_id) : null,
      litros: gastoForm.litros !== '' ? Number(gastoForm.litros) : null,
      monto_bs: Number(gastoForm.monto_bs),
    })
    showGastoModal.value = false
    showFeedback('Gasto de bus registrado correctamente.')
    await loadAll()
  } catch (e) {
    gastoError.value = extraerError(e, 'No se pudo registrar el gasto.')
  } finally {
    savingGasto.value = false
  }
}

async function eliminarGasto(id) {
  if (!window.confirm('¿Eliminar este registro de gasto?')) return
  try {
    await busService.deleteGasto(id)
    showFeedback('Gasto eliminado.')
    await loadAll()
  } catch (e) {
    errorMessage.value = extraerError(e, 'No se pudo eliminar el gasto.')
  }
}

// ---------- MODAL: MANTENIMIENTO ----------
const showMantModal = ref(false)
const savingMant = ref(false)
const mantError = ref('')
const editingMantId = ref(null)
const mantForm = reactive({
  bus_id: '',
  tipo: 'Preventivo',
  fecha_inicio: hoyISO(),
  fecha_fin: '',
  kilometraje: '',
  taller_proveedor: '',
  descripcion: '',
  costo_bs: 0,
  estado: 'Programado',
  proximo_km: '',
  proxima_fecha: '',
})

function openCreateMant() {
  editingMantId.value = null
  const b = buses.value[0]
  Object.assign(mantForm, {
    bus_id: b?.id || '',
    tipo: 'Preventivo',
    fecha_inicio: hoyISO(),
    fecha_fin: '',
    kilometraje: b?.kilometraje_actual ?? '',
    taller_proveedor: '',
    descripcion: '',
    costo_bs: 0,
    estado: 'Programado',
    proximo_km: '',
    proxima_fecha: '',
  })
  mantError.value = ''
  showMantModal.value = true
}

function openEditMant(m) {
  editingMantId.value = m.id
  Object.assign(mantForm, {
    bus_id: m.bus_id,
    tipo: m.tipo,
    fecha_inicio: soloFecha(m.fecha_inicio),
    fecha_fin: soloFecha(m.fecha_fin),
    kilometraje: m.kilometraje ?? '',
    taller_proveedor: m.taller_proveedor || '',
    descripcion: m.descripcion || '',
    costo_bs: m.costo_bs ?? 0,
    estado: m.estado || 'Programado',
    proximo_km: m.proximo_km ?? '',
    proxima_fecha: soloFecha(m.proxima_fecha),
  })
  mantError.value = ''
  showMantModal.value = true
}

async function guardarMantenimiento() {
  savingMant.value = true
  mantError.value = ''
  try {
    const payload = {
      ...mantForm,
      bus_id: Number(mantForm.bus_id),
      fecha_fin: mantForm.fecha_fin || null,
      kilometraje: mantForm.kilometraje !== '' ? Number(mantForm.kilometraje) : null,
      costo_bs: mantForm.costo_bs !== '' ? Number(mantForm.costo_bs) : 0,
      proximo_km: mantForm.proximo_km !== '' ? Number(mantForm.proximo_km) : null,
      proxima_fecha: mantForm.proxima_fecha || null,
    }
    if (editingMantId.value) {
      await busService.updateMantenimiento(editingMantId.value, payload)
      showFeedback('Mantenimiento actualizado.')
    } else {
      await busService.createMantenimiento(payload)
      showFeedback('Mantenimiento registrado correctamente.')
    }
    showMantModal.value = false
    await loadAll()
  } catch (e) {
    mantError.value = extraerError(e, 'No se pudo guardar el mantenimiento.')
  } finally {
    savingMant.value = false
  }
}

// ---------- MODAL: CHOFER ----------
const showChoferModal = ref(false)
const savingChofer = ref(false)
const choferError = ref('')
const choferForm = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
})

function openCreateChofer() {
  Object.assign(choferForm, { name: '', email: '', password: '', password_confirmation: '' })
  choferError.value = ''
  showChoferModal.value = true
}

async function guardarChofer() {
  savingChofer.value = true
  choferError.value = ''
  try {
    await busService.createChofer({ ...choferForm })
    showChoferModal.value = false
    showFeedback('Cuenta de chofer creada y habilitada para bitácoras.')
    await loadAll()
  } catch (e) {
    choferError.value = extraerError(e, 'No se pudo crear el usuario de chofer.')
  } finally {
    savingChofer.value = false
  }
}

function badgeEstadoBus(estado) {
  switch (estado) {
    case 'Operativo':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200'
    case 'En Ruta':
      return 'bg-sky-100 text-sky-800 border-sky-200'
    case 'En Mantenimiento':
      return 'bg-amber-100 text-amber-800 border-amber-200'
    default:
      return 'bg-red-100 text-red-800 border-red-200'
  }
}

function badgeEstadoBitacora(estado) {
  switch (estado) {
    case 'Programado':
      return 'bg-blue-100 text-blue-800'
    case 'En Ruta':
      return 'bg-amber-100 text-amber-800'
    case 'Finalizado':
      return 'bg-emerald-100 text-emerald-800'
    default:
      return 'bg-stone-200 text-stone-700'
  }
}

onMounted(loadAll)
</script>

<template>
  <div class="mt-6 space-y-6">
    <!-- Encabezado -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <span class="rounded bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-800">
            {{ isChofer ? 'Portal de Chofer SEDEDE' : 'Parque Automotor SEDEDE' }}
          </span>
          <span class="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
            Partida 34100 · Combustible y Bitácoras
          </span>
        </div>
        <h1 class="mt-1 font-display text-2xl font-bold text-brand-700">
          {{ isChofer ? 'Mis Viajes Asignados, Gastos y Mantenimiento' : 'Gestión de Buses, Bitácoras y Combustible' }}
        </h1>
        <p class="text-xs text-slate-600">
          Control de buses propios del SEDEDE, apoyo de combustible a selecciones departamentales, choferes y bitácoras por rango de fechas.
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-if="canEditPresupuesto"
          type="button"
          class="rounded-xl border border-stone-300 bg-surface px-3.5 py-2 text-xs font-bold text-ink shadow-xs hover:bg-bone"
          @click="openPresupuestoModal"
        >
          ⛽ Ajustar Presupuesto Combustible
        </button>
        <button
          v-if="canManage"
          type="button"
          class="btn-primary text-xs font-bold"
          @click="openCreateBitacora()"
        >
          + Nueva Bitácora / Asignar Bus
        </button>
      </div>
    </div>

    <!-- Alertas -->
    <div v-if="feedbackMessage" class="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
      ✓ {{ feedbackMessage }}
    </div>
    <div v-if="errorMessage" role="alert" class="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
      {{ errorMessage }}
    </div>

    <!-- Tarjetas KPI -->
    <div v-if="resumen" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-2xl border border-stone-200 bg-surface p-4 shadow-sm">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Flota Propia SEDEDE</p>
        <p class="mt-1 font-display text-2xl font-extrabold text-ink">{{ resumen.flota.total }} buses</p>
        <p class="mt-1 text-xs text-slate-600">
          <span class="font-semibold text-emerald-700">{{ resumen.flota.operativos }} operativos</span> ·
          <span class="font-semibold text-sky-700">{{ resumen.flota.en_ruta }} en ruta</span> ·
          <span class="font-semibold text-amber-700">{{ resumen.flota.en_mantenimiento }} taller</span>
        </p>
      </div>

      <div class="rounded-2xl border border-stone-200 bg-surface p-4 shadow-sm">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Viajes en Bitácora (Rango)</p>
        <p class="mt-1 font-display text-2xl font-extrabold text-ink">{{ resumen.bitacoras.total }} viajes</p>
        <p class="mt-1 text-xs text-slate-600">
          {{ resumen.bitacoras.programados }} prog. · {{ resumen.bitacoras.en_ruta }} en ruta · {{ resumen.bitacoras.finalizados }} fin.
        </p>
      </div>

      <div class="rounded-2xl border border-stone-200 bg-surface p-4 shadow-sm">
        <div class="flex items-center justify-between">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Combustible Partida {{ presupuesto?.partida_codigo || '34100' }}
          </p>
          <span class="rounded bg-brand-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-800">
            {{ presupuesto?.gestion }}
          </span>
        </div>
        <p class="mt-1 font-mono text-xl font-extrabold text-emerald-700">
          Bs {{ money(presupuesto?.saldo_disponible) }}
          <span class="text-[11px] font-normal text-slate-500">disp.</span>
        </p>
        <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-bone">
          <div
            class="h-full rounded-full bg-brand-600 transition-all"
            :style="{ width: `${Math.min(100, presupuesto?.porcentaje_ejecucion || 0)}%` }"
          ></div>
        </div>
        <p class="mt-1 text-[11px] text-slate-600">
          Ejecutado: Bs {{ money(presupuesto?.monto_ejecutado) }} / Bs {{ money(presupuesto?.monto_asignado) }}
        </p>
      </div>

      <div class="rounded-2xl border border-stone-200 bg-surface p-4 shadow-sm">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Gastos y Mantenimiento</p>
        <p class="mt-1 font-mono text-xl font-extrabold text-ink">
          Bs {{ money((resumen.gastos_total_bs || 0) + (resumen.mantenimientos_total_bs || 0)) }}
        </p>
        <p class="mt-1 text-xs text-slate-600">
          Gastos ruta: Bs {{ money(resumen.gastos_total_bs) }} · Taller: Bs {{ money(resumen.mantenimientos_total_bs) }}
        </p>
      </div>
    </div>

    <!-- Banner de Trámites de Transporte aprobados pendientes de asignación -->
    <div
      v-if="canManage && tramitesPendientesBus.length > 0"
      class="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 shadow-xs"
    >
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-xs font-extrabold uppercase tracking-wider text-amber-900">
            🚌 Solicitudes de Transporte Aprobadas (Etapa ≥ 10) Pendientes de Asignación
          </h2>
          <p class="text-xs text-amber-800">
            Estas asociaciones ya cuentan con aprobación del SEDEDE y están listas para asignarles bus, chofer y apoyo de combustible.
          </p>
        </div>
        <span class="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
          {{ tramitesPendientesBus.length }} pendiente(s)
        </span>
      </div>

      <div class="mt-3 grid gap-2.5 md:grid-cols-2">
        <div
          v-for="tr in tramitesPendientesBus"
          :key="tr.id"
          class="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-surface p-3 text-xs"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="rounded bg-brand-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-800">
                {{ tr.codigo_tramite }}
              </span>
              <span class="font-bold text-slate-800 truncate">{{ tr.asociacion?.nombre || 'Asociación' }}</span>
            </div>
            <p class="mt-1 font-semibold text-ink truncate">{{ tr.evento_nombre }}</p>
            <p class="text-[11px] text-slate-500">
              Fecha: {{ formatoFecha(tr.fecha_evento) }} · Presupuesto: Bs {{ money(tr.monto_aprobado ?? tr.monto_solicitado) }}
              <span v-if="tr.datos_transporte?.destino"> · Destino: {{ tr.datos_transporte.destino }}</span>
            </p>
          </div>
          <button
            type="button"
            class="btn-primary shrink-0 px-3 py-1.5 text-[11px] font-bold"
            @click="openCreateBitacora(tr)"
          >
            Asignar Bus →
          </button>
        </div>
      </div>
    </div>

    <!-- Pestañas -->
    <div class="flex flex-wrap gap-2 rounded-2xl border border-stone-200 bg-bone p-1.5">
      <button
        v-for="t in tabsDisponibles"
        :key="t.id"
        type="button"
        class="rounded-xl px-3.5 py-2 text-xs font-bold transition-all"
        :class="activeTab === t.id ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-700 hover:bg-surface'"
        @click="activeTab = t.id"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- Barra de Filtros por Rango de Fechas -->
    <div class="rounded-2xl border border-stone-200 bg-surface p-4 shadow-sm">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label class="mb-1 block text-[11px] font-bold text-slate-600">Desde (Fecha)</label>
          <input v-model="filtros.fecha_desde" type="date" class="input-field text-xs" />
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-slate-600">Hasta (Fecha)</label>
          <input v-model="filtros.fecha_hasta" type="date" class="input-field text-xs" />
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-slate-600">Bus</label>
          <select v-model="filtros.bus_id" class="input-field text-xs">
            <option value="">Todos los buses</option>
            <option v-for="b in buses" :key="b.id" :value="b.id">
              {{ b.codigo_interno }} ({{ b.placa }})
            </option>
          </select>
        </div>
        <div v-if="!isChofer">
          <label class="mb-1 block text-[11px] font-bold text-slate-600">Chofer</label>
          <select v-model="filtros.chofer_id" class="input-field text-xs">
            <option value="">Todos los choferes</option>
            <option v-for="c in choferes" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-slate-600">Buscar</label>
          <input v-model="filtros.q" type="text" placeholder="Destino, selección, código..." class="input-field text-xs" />
        </div>
        <div class="flex items-end gap-2">
          <button type="button" class="btn-primary flex-1 py-2 text-xs font-bold" @click="aplicarFiltros">
            Filtrar
          </button>
          <button
            type="button"
            class="rounded-md border border-stone-300 bg-paper px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-bone"
            @click="limpiarFiltros"
          >
            Limpiar
          </button>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="rounded-2xl border border-stone-200 bg-surface p-10 text-center text-xs text-slate-500">
      Cargando registros del parque automotor...
    </div>

    <!-- TAB 1: BITÁCORAS POR RANGO DE FECHAS -->
    <div v-else-if="activeTab === 'bitacoras'" class="space-y-4">
      <div v-if="bitacoras.length === 0" class="rounded-2xl border border-dashed border-stone-300 bg-surface p-10 text-center text-xs text-slate-500">
        No hay bitácoras registradas en el rango de fechas seleccionado.
      </div>
      <div v-else class="overflow-x-auto rounded-2xl border border-stone-200 bg-surface shadow-sm">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-stone-200 bg-bone/70 text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th class="px-4 py-3">Bitácora / Trámite</th>
              <th class="px-4 py-3">Bus y Chofer</th>
              <th class="px-4 py-3">Selección / Asociación</th>
              <th class="px-4 py-3">Rango de Fechas</th>
              <th class="px-4 py-3">Trayecto</th>
              <th class="px-4 py-3">Combustible y Km</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200/80">
            <tr v-for="bit in bitacoras" :key="bit.id" class="hover:bg-paper/60">
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="rounded bg-brand-100 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-800">
                  {{ bit.codigo_bitacora }}
                </span>
                <div v-if="bit.tramite" class="mt-1 font-mono text-[10px] text-slate-500">
                  {{ bit.tramite.codigo_tramite }}
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="font-bold text-ink">{{ bit.bus?.codigo_interno }} · {{ bit.bus?.placa }}</div>
                <div class="text-[11px] text-slate-600">Chofer: {{ bit.chofer?.name }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold text-ink">{{ bit.seleccion_nombre }}</div>
                <div class="text-[11px] text-slate-500">{{ bit.asociacion?.nombre || 'Institucional SEDEDE' }}</div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="font-semibold text-ink">{{ formatoFecha(bit.fecha_salida) }}</div>
                <div class="text-[11px] text-slate-500">al {{ formatoFecha(bit.fecha_retorno) }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold text-ink">{{ bit.origen }} → {{ bit.destino }}</div>
                <div v-if="bit.trayecto_detalle" class="line-clamp-1 max-w-xs text-[11px] text-slate-500">
                  {{ bit.trayecto_detalle }}
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="font-mono font-bold text-emerald-700">Bs {{ money(bit.combustible_apoyado_bs) }}</div>
                <div class="text-[11px] text-slate-500">
                  {{ bit.km_salida ?? '—' }} → {{ bit.km_llegada ?? '—' }} km
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold" :class="badgeEstadoBitacora(bit.estado)">
                  {{ bit.estado }}
                </span>
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                <button
                  v-if="bit.estado === 'Programado'"
                  type="button"
                  class="rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
                  @click="openCambiarEstado(bit, 'En Ruta')"
                >
                  Iniciar
                </button>
                <button
                  v-if="bit.estado === 'Programado' || bit.estado === 'En Ruta'"
                  type="button"
                  class="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                  @click="openCambiarEstado(bit, 'Finalizado')"
                >
                  Finalizar
                </button>
                <button
                  v-if="canManage"
                  type="button"
                  class="rounded-lg border border-stone-300 bg-paper px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-bone"
                  @click="openEditBitacora(bit)"
                >
                  Editar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 2: FLOTA DE BUSES PROPIOS -->
    <div v-else-if="activeTab === 'flota'" class="space-y-4">
      <div class="flex justify-end">
        <button v-if="canManage" type="button" class="btn-primary text-xs font-bold" @click="openCreateBus">
          + Registrar Bus Propio SEDEDE
        </button>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div v-for="b in buses" :key="b.id" class="rounded-2xl border border-stone-200 bg-surface p-5 shadow-sm space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="rounded bg-brand-100 px-2 py-0.5 font-mono text-[11px] font-extrabold text-brand-800">
                {{ b.codigo_interno }}
              </span>
              <h3 class="mt-1 font-display text-base font-bold text-ink">
                {{ b.marca }} {{ b.modelo }}
              </h3>
              <p class="font-mono text-xs text-slate-500">Placa: {{ b.placa }} · Año {{ b.anio || 'N/D' }}</p>
            </div>
            <span class="rounded-full border px-2.5 py-0.5 text-[10px] font-bold" :class="badgeEstadoBus(b.estado)">
              {{ b.estado }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2 rounded-xl border border-stone-200/80 bg-paper p-3 text-xs">
            <div>
              <span class="text-[10px] font-semibold text-slate-500">Capacidad / Comb.</span>
              <p class="font-bold text-ink">{{ b.capacidad_pasajeros }} pas. · {{ b.tipo_combustible }}</p>
            </div>
            <div>
              <span class="text-[10px] font-semibold text-slate-500">Kilometraje</span>
              <p class="font-mono font-bold text-ink">{{ Number(b.kilometraje_actual || 0).toLocaleString('es-BO') }} km</p>
            </div>
            <div class="col-span-2">
              <span class="text-[10px] font-semibold text-slate-500">Chofer Titular (Predeterminado)</span>
              <p class="font-bold text-ink">{{ b.chofer_predeterminado?.name || 'Asignación rotativa por turno' }}</p>
            </div>
          </div>

          <div class="flex items-center justify-between text-[11px] text-slate-500">
            <span>{{ b.bitacoras_count || 0 }} viajes · {{ b.mantenimientos_count || 0 }} mant.</span>
            <button
              v-if="canManage"
              type="button"
              class="font-bold text-brand-700 hover:underline"
              @click="openEditBus(b)"
            >
              Editar ficha →
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: GASTOS Y COMBUSTIBLE -->
    <div v-else-if="activeTab === 'gastos'" class="space-y-4">
      <div class="flex justify-end">
        <button v-if="canRegisterGasto" type="button" class="btn-primary text-xs font-bold" @click="openCreateGasto">
          + Registrar Gasto de Bus / Ruta
        </button>
      </div>

      <div v-if="gastos.length === 0" class="rounded-2xl border border-dashed border-stone-300 bg-surface p-10 text-center text-xs text-slate-500">
        No existen gastos registrados en el rango seleccionado.
      </div>
      <div v-else class="overflow-x-auto rounded-2xl border border-stone-200 bg-surface shadow-sm">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-stone-200 bg-bone/70 text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th class="px-4 py-3">Fecha</th>
              <th class="px-4 py-3">Bus / Bitácora</th>
              <th class="px-4 py-3">Categoría y Detalle</th>
              <th class="px-4 py-3">Factura / Presupuesto</th>
              <th class="px-4 py-3 text-right">Monto (Bs)</th>
              <th v-if="canManage" class="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200/80">
            <tr v-for="g in gastos" :key="g.id" class="hover:bg-paper/60">
              <td class="px-4 py-3 whitespace-nowrap font-semibold text-ink">{{ formatoFecha(g.fecha) }}</td>
              <td class="px-4 py-3">
                <div class="font-bold text-ink">{{ g.bus?.codigo_interno }} ({{ g.bus?.placa }})</div>
                <div v-if="g.bitacora" class="text-[11px] text-slate-500">
                  {{ g.bitacora.codigo_bitacora }} · {{ g.bitacora.seleccion_nombre }}
                </div>
              </td>
              <td class="px-4 py-3">
                <span class="rounded bg-bone px-2 py-0.5 text-[10px] font-bold text-ink">{{ g.categoria }}</span>
                <p class="mt-1 text-slate-700">{{ g.descripcion }}</p>
              </td>
              <td class="px-4 py-3 text-[11px]">
                <div>{{ g.nro_factura_recibo || 'Sin comprobante' }}</div>
                <span v-if="g.descuenta_presupuesto" class="inline-block mt-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  Descuenta Partida 34100
                </span>
              </td>
              <td class="px-4 py-3 text-right font-mono font-bold text-ink">Bs {{ money(g.monto_bs) }}</td>
              <td v-if="canManage" class="px-4 py-3 text-right">
                <button type="button" class="text-xs font-bold text-red-600 hover:underline" @click="eliminarGasto(g.id)">
                  Eliminar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 4: MANTENIMIENTOS -->
    <div v-else-if="activeTab === 'mantenimientos'" class="space-y-4">
      <div class="flex justify-end">
        <button v-if="canRegisterMantenimiento" type="button" class="btn-primary text-xs font-bold" @click="openCreateMant">
          + Registrar Mantenimiento
        </button>
      </div>

      <div v-if="mantenimientos.length === 0" class="rounded-2xl border border-dashed border-stone-300 bg-surface p-10 text-center text-xs text-slate-500">
        No existen mantenimientos registrados en este rango.
      </div>
      <div v-else class="overflow-x-auto rounded-2xl border border-stone-200 bg-surface shadow-sm">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-stone-200 bg-bone/70 text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th class="px-4 py-3">Bus</th>
              <th class="px-4 py-3">Tipo & Descripción</th>
              <th class="px-4 py-3">Fechas</th>
              <th class="px-4 py-3">Taller / Km</th>
              <th class="px-4 py-3">Costo</th>
              <th class="px-4 py-3">Estado</th>
              <th v-if="canManage" class="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200/80">
            <tr v-for="m in mantenimientos" :key="m.id" class="hover:bg-paper/60">
              <td class="px-4 py-3 font-bold text-ink">
                {{ m.bus?.codigo_interno }}
                <div class="text-[11px] font-normal text-slate-500">{{ m.bus?.placa }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="rounded bg-bone px-2 py-0.5 text-[10px] font-bold text-ink">{{ m.tipo }}</span>
                <p class="mt-1 text-slate-700">{{ m.descripcion }}</p>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div>Inicio: {{ formatoFecha(m.fecha_inicio) }}</div>
                <div v-if="m.fecha_fin" class="text-[11px] text-slate-500">Fin: {{ formatoFecha(m.fecha_fin) }}</div>
              </td>
              <td class="px-4 py-3 text-[11px]">
                <div class="font-semibold text-ink">{{ m.taller_proveedor || 'Mantenimiento interno' }}</div>
                <div class="text-slate-500">{{ m.kilometraje ? `${m.kilometraje} km` : '—' }}</div>
              </td>
              <td class="px-4 py-3 font-mono font-bold text-ink">Bs {{ money(m.costo_bs) }}</td>
              <td class="px-4 py-3">
                <span class="rounded-full bg-bone px-2.5 py-0.5 text-[10px] font-bold text-ink">{{ m.estado }}</span>
              </td>
              <td v-if="canManage" class="px-4 py-3 text-right">
                <button type="button" class="text-xs font-bold text-brand-700 hover:underline" @click="openEditMant(m)">
                  Editar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- TAB 5: CHOFERES -->
    <div v-else-if="activeTab === 'choferes'" class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-xs text-slate-600">
          Los choferes pueden iniciar sesión con su propia cuenta para consultar sus viajes, cerrar kilometraje y registrar gastos o mantenimientos.
        </p>
        <button v-if="canCreateChofer" type="button" class="btn-primary text-xs font-bold" @click="openCreateChofer">
          + Nuevo Usuario Chofer
        </button>
      </div>

      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="c in choferes" :key="c.id" class="rounded-2xl border border-stone-200 bg-surface p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <h3 class="font-display text-base font-bold text-ink">{{ c.name }}</h3>
            <span
              class="rounded-full px-2 py-0.5 text-[10px] font-bold"
              :class="c.activo ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'"
            >
              {{ c.activo ? 'Activo' : 'Inactivo' }}
            </span>
          </div>
          <p class="mt-0.5 text-xs text-slate-500">{{ c.email }}</p>
          <div class="mt-3 flex items-center justify-between rounded-xl border border-stone-200/80 bg-paper p-3 text-xs">
            <div>
              <span class="text-[10px] text-slate-500">Buses asignados</span>
              <p class="font-bold text-ink">{{ c.buses_asignados?.length ? c.buses_asignados.join(', ') : 'Rotativo' }}</p>
            </div>
            <div class="text-right">
              <span class="text-[10px] text-slate-500">Viajes</span>
              <p class="font-mono font-bold text-brand-700">{{ c.viajes_totales || 0 }} ({{ c.viajes_activos || 0 }} activos)</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL BUS -->
    <div v-if="showBusModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div class="w-full max-w-2xl rounded-2xl bg-surface p-6 shadow-2xl border border-stone-200 my-8">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 class="font-display text-lg font-bold text-ink">
            {{ editingBusId ? 'Editar Bus SEDEDE' : 'Registrar Nuevo Bus SEDEDE' }}
          </h3>
          <button type="button" class="text-slate-500 hover:text-ink" @click="showBusModal = false">✕</button>
        </div>
        <form class="mt-4 space-y-3" @submit.prevent="guardarBus">
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Código Interno *</label>
              <input v-model="busForm.codigo_interno" type="text" required placeholder="BUS-SEDEDE-03" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Placa *</label>
              <input v-model="busForm.placa" type="text" required placeholder="CHQ-5012" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Marca *</label>
              <input v-model="busForm.marca" type="text" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Modelo *</label>
              <input v-model="busForm.modelo" type="text" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Capacidad Pasajeros *</label>
              <input v-model.number="busForm.capacidad_pasajeros" type="number" min="5" max="120" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Combustible *</label>
              <select v-model="busForm.tipo_combustible" class="input-field text-xs">
                <option value="Diesel">Diesel</option>
                <option value="Gasolina">Gasolina</option>
                <option value="GNV">GNV</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Kilometraje Actual</label>
              <input v-model.number="busForm.kilometraje_actual" type="number" min="0" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Chofer Titular (Opcional)</label>
              <select v-model="busForm.chofer_predeterminado_id" class="input-field text-xs">
                <option value="">Rotativo / Sin titular fijo</option>
                <option v-for="c in choferes" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Vencimiento SOAT</label>
              <input v-model="busForm.soat_vencimiento" type="date" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Inspección Técnica Vehicular</label>
              <input v-model="busForm.inspeccion_tecnica_vencimiento" type="date" class="input-field text-xs" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Observaciones</label>
            <textarea v-model="busForm.observaciones" rows="2" class="input-field text-xs"></textarea>
          </div>
          <p v-if="busError" class="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">{{ busError }}</p>
          <div class="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <button type="button" class="btn-secondary text-xs" @click="showBusModal = false">Cancelar</button>
            <button type="submit" class="btn-primary text-xs font-bold" :disabled="savingBus">
              {{ savingBus ? 'Guardando...' : 'Guardar Bus' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL BITÁCORA -->
    <div v-if="showBitacoraModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div class="w-full max-w-2xl rounded-2xl bg-surface p-6 shadow-2xl border border-stone-200 my-8 max-h-[92vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 class="font-display text-lg font-bold text-ink">
            {{ editingBitacoraId ? 'Editar Bitácora de Viaje' : 'Nueva Bitácora / Asignación de Bus y Combustible' }}
          </h3>
          <button type="button" class="text-slate-500 hover:text-ink" @click="showBitacoraModal = false">✕</button>
        </div>
        <form class="mt-4 space-y-3" @submit.prevent="guardarBitacora">
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Bus SEDEDE *</label>
              <select v-model="bitacoraForm.bus_id" required class="input-field text-xs" :disabled="!!editingBitacoraId" @change="onBusSelectionChange">
                <option value="" disabled>Seleccione bus...</option>
                <option v-for="b in buses" :key="b.id" :value="b.id">
                  {{ b.codigo_interno }} ({{ b.placa }}) — {{ b.capacidad_pasajeros }} pas. [{{ b.estado }}]
                </option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Chofer Asignado (Titular o Turno) *</label>
              <select v-model="bitacoraForm.chofer_id" required class="input-field text-xs">
                <option value="" disabled>Seleccione chofer...</option>
                <option v-for="c in choferes" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Asociación Solicitante (Opcional)</label>
              <select v-model="bitacoraForm.asociacion_id" class="input-field text-xs">
                <option value="">Institucional SEDEDE / General</option>
                <option v-for="a in asociaciones" :key="a.id" :value="a.id">{{ a.nombre }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Selección / Delegación *</label>
              <input v-model="bitacoraForm.seleccion_nombre" type="text" required placeholder="Ej. Selección Chuquisaca Sub-19" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Fecha de Salida *</label>
              <input v-model="bitacoraForm.fecha_salida" type="date" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Fecha de Retorno *</label>
              <input v-model="bitacoraForm.fecha_retorno" type="date" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Origen *</label>
              <input v-model="bitacoraForm.origen" type="text" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Destino *</label>
              <input v-model="bitacoraForm.destino" type="text" required placeholder="Ej. Tarija / La Paz / Cochabamba" class="input-field text-xs" />
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700">Detalle del Trayecto / Ruta</label>
              <input v-model="bitacoraForm.trayecto_detalle" type="text" placeholder="Ruta y paradas programadas..." class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Apoyo Combustible (Bs · Partida 34100)</label>
              <input
                v-model="bitacoraForm.combustible_apoyado_bs"
                type="number"
                min="0"
                step="0.01"
                class="input-field text-xs font-mono"
                @keydown="bloquearTeclasNoImporte"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Litros Estimados / Cargados</label>
              <input v-model="bitacoraForm.combustible_litros" type="number" min="0" step="0.01" class="input-field text-xs font-mono" @keydown="bloquearTeclasNoImporte" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Pasajeros</label>
              <input v-model.number="bitacoraForm.cantidad_pasajeros" type="number" min="1" max="120" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Kilometraje Salida</label>
              <input v-model.number="bitacoraForm.km_salida" type="number" min="0" class="input-field text-xs" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Observaciones</label>
            <textarea v-model="bitacoraForm.observaciones" rows="2" class="input-field text-xs"></textarea>
          </div>
          <p v-if="bitacoraError" class="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">{{ bitacoraError }}</p>
          <div class="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <button type="button" class="btn-secondary text-xs" @click="showBitacoraModal = false">Cancelar</button>
            <button type="submit" class="btn-primary text-xs font-bold" :disabled="savingBitacora">
              {{ savingBitacora ? 'Guardando...' : 'Guardar Bitácora' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL ESTADO DE VIAJE -->
    <div v-if="showEstadoModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl border border-stone-200">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 class="font-display text-base font-bold text-ink">
            Actualizar Viaje {{ estadoTarget?.codigo_bitacora }}
          </h3>
          <button type="button" class="text-slate-500 hover:text-ink" @click="showEstadoModal = false">✕</button>
        </div>
        <form class="mt-4 space-y-3" @submit.prevent="guardarCambioEstado">
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Estado del Viaje</label>
            <select v-model="estadoForm.estado" class="input-field text-xs">
              <option value="Programado">Programado</option>
              <option value="En Ruta">En Ruta</option>
              <option value="Finalizado">Finalizado</option>
              <option v-if="canManage" value="Cancelado">Cancelado</option>
            </select>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Km Salida</label>
              <input v-model.number="estadoForm.km_salida" type="number" min="0" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Km Llegada</label>
              <input v-model.number="estadoForm.km_llegada" type="number" min="0" class="input-field text-xs" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Litros Reales Cargados</label>
            <input v-model="estadoForm.combustible_litros" type="number" min="0" step="0.01" class="input-field text-xs" @keydown="bloquearTeclasNoImporte" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Novedades / Observaciones</label>
            <textarea v-model="estadoForm.observaciones" rows="2" class="input-field text-xs"></textarea>
          </div>
          <p v-if="estadoError" class="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">{{ estadoError }}</p>
          <div class="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <button type="button" class="btn-secondary text-xs" @click="showEstadoModal = false">Cancelar</button>
            <button type="submit" class="btn-primary text-xs font-bold" :disabled="savingEstado">Guardar</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL PRESUPUESTO COMBUSTIBLE -->
    <div v-if="showPresupuestoModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl border border-stone-200">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 class="font-display text-base font-bold text-ink">Presupuesto de Combustible (Partida 34100)</h3>
          <button type="button" class="text-slate-500 hover:text-ink" @click="showPresupuestoModal = false">✕</button>
        </div>
        <form class="mt-4 space-y-3" @submit.prevent="guardarPresupuesto">
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Gestión *</label>
              <input v-model.number="presupuestoForm.gestion" type="number" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Código Partida *</label>
              <input v-model="presupuestoForm.partida_codigo" type="text" required class="input-field text-xs font-mono" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Nombre de Partida</label>
            <input v-model="presupuestoForm.partida_nombre" type="text" required class="input-field text-xs" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Monto Anual Asignado (Bs) *</label>
            <input v-model="presupuestoForm.monto_asignado" type="number" min="0" step="0.01" required class="input-field text-xs font-mono" @keydown="bloquearTeclasNoImporte" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Observaciones</label>
            <textarea v-model="presupuestoForm.observaciones" rows="2" class="input-field text-xs"></textarea>
          </div>
          <p v-if="presupuestoError" class="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">{{ presupuestoError }}</p>
          <div class="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <button type="button" class="btn-secondary text-xs" @click="showPresupuestoModal = false">Cancelar</button>
            <button type="submit" class="btn-primary text-xs font-bold" :disabled="savingPresupuesto">Guardar</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL GASTO -->
    <div v-if="showGastoModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="w-full max-w-lg rounded-2xl bg-surface p-6 shadow-2xl border border-stone-200">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 class="font-display text-base font-bold text-ink">Registrar Gasto de Bus</h3>
          <button type="button" class="text-slate-500 hover:text-ink" @click="showGastoModal = false">✕</button>
        </div>
        <form class="mt-4 space-y-3" @submit.prevent="guardarGasto">
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Bus *</label>
              <select v-model="gastoForm.bus_id" required class="input-field text-xs">
                <option value="" disabled>Seleccione bus...</option>
                <option v-for="b in buses" :key="b.id" :value="b.id">{{ b.codigo_interno }} ({{ b.placa }})</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Bitácora Asociada (Opcional)</label>
              <select v-model="gastoForm.bitacora_id" class="input-field text-xs">
                <option value="">Sin bitácora específica</option>
                <option v-for="bit in bitacoras" :key="bit.id" :value="bit.id">{{ bit.codigo_bitacora }} — {{ bit.destino }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Fecha *</label>
              <input v-model="gastoForm.fecha" type="date" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Categoría *</label>
              <select v-model="gastoForm.categoria" class="input-field text-xs">
                <option value="Combustible">Combustible</option>
                <option value="Peaje">Peaje</option>
                <option value="Viático Chofer">Viático Chofer</option>
                <option value="Lubricantes">Lubricantes</option>
                <option value="Lavado">Lavado</option>
                <option value="Repuesto">Repuesto</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Monto (Bs) *</label>
              <input v-model="gastoForm.monto_bs" type="number" min="0.01" step="0.01" required class="input-field text-xs font-mono" @keydown="bloquearTeclasNoImporte" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">N° Factura / Recibo</label>
              <input v-model="gastoForm.nro_factura_recibo" type="text" class="input-field text-xs" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Descripción *</label>
            <input v-model="gastoForm.descripcion" type="text" required class="input-field text-xs" />
          </div>
          <label v-if="gastoForm.categoria === 'Combustible' && !isChofer" class="flex items-center gap-2 text-xs font-semibold text-ink">
            <input v-model="gastoForm.descuenta_presupuesto" type="checkbox" class="rounded border-stone-300 text-brand-600" />
            <span>Descontar del Presupuesto Anual de Combustible (Partida 34100)</span>
          </label>
          <p v-if="gastoError" class="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">{{ gastoError }}</p>
          <div class="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <button type="button" class="btn-secondary text-xs" @click="showGastoModal = false">Cancelar</button>
            <button type="submit" class="btn-primary text-xs font-bold" :disabled="savingGasto">Guardar Gasto</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL MANTENIMIENTO -->
    <div v-if="showMantModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div class="w-full max-w-lg rounded-2xl bg-surface p-6 shadow-2xl border border-stone-200 my-8">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 class="font-display text-base font-bold text-ink">
            {{ editingMantId ? 'Actualizar Mantenimiento' : 'Registrar Mantenimiento de Bus' }}
          </h3>
          <button type="button" class="text-slate-500 hover:text-ink" @click="showMantModal = false">✕</button>
        </div>
        <form class="mt-4 space-y-3" @submit.prevent="guardarMantenimiento">
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Bus *</label>
              <select v-model="mantForm.bus_id" required class="input-field text-xs" :disabled="!!editingMantId">
                <option value="" disabled>Seleccione bus...</option>
                <option v-for="b in buses" :key="b.id" :value="b.id">{{ b.codigo_interno }} ({{ b.placa }})</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Tipo *</label>
              <select v-model="mantForm.tipo" class="input-field text-xs">
                <option value="Preventivo">Preventivo</option>
                <option value="Correctivo">Correctivo</option>
                <option value="Inspección Técnica">Inspección Técnica</option>
                <option value="SOAT / Documentación">SOAT / Documentación</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Fecha Inicio *</label>
              <input v-model="mantForm.fecha_inicio" type="date" required class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Estado</label>
              <select v-model="mantForm.estado" class="input-field text-xs">
                <option value="Programado">Programado</option>
                <option value="En Taller">En Taller</option>
                <option value="Completado">Completado</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Kilometraje</label>
              <input v-model.number="mantForm.kilometraje" type="number" min="0" class="input-field text-xs" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">Costo (Bs)</label>
              <input v-model="mantForm.costo_bs" type="number" min="0" step="0.01" class="input-field text-xs font-mono" @keydown="bloquearTeclasNoImporte" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Taller / Proveedor</label>
            <input v-model="mantForm.taller_proveedor" type="text" class="input-field text-xs" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Descripción del Trabajo / Falla *</label>
            <textarea v-model="mantForm.descripcion" rows="2" required class="input-field text-xs"></textarea>
          </div>
          <p v-if="mantError" class="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">{{ mantError }}</p>
          <div class="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <button type="button" class="btn-secondary text-xs" @click="showMantModal = false">Cancelar</button>
            <button type="submit" class="btn-primary text-xs font-bold" :disabled="savingMant">Guardar</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL NUEVO CHOFER -->
    <div v-if="showChoferModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl border border-stone-200">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <h3 class="font-display text-base font-bold text-ink">Crear Cuenta de Chofer SEDEDE</h3>
          <button type="button" class="text-slate-500 hover:text-ink" @click="showChoferModal = false">✕</button>
        </div>
        <form class="mt-4 space-y-3" @submit.prevent="guardarChofer">
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Nombre Completo *</label>
            <input v-model="choferForm.name" type="text" required class="input-field text-xs" placeholder="Ej. Juan Carlos Mamani" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Correo Electrónico *</label>
            <input v-model="choferForm.email" type="email" required class="input-field text-xs" placeholder="chofer2@sedede.gob.bo" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Contraseña *</label>
            <input v-model="choferForm.password" type="password" required class="input-field text-xs" />
            <PasswordRequisitos :valor="choferForm.password" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">Confirmar Contraseña *</label>
            <input v-model="choferForm.password_confirmation" type="password" required class="input-field text-xs" />
          </div>
          <p v-if="choferError" class="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">{{ choferError }}</p>
          <div class="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <button type="button" class="btn-secondary text-xs" @click="showChoferModal = false">Cancelar</button>
            <button type="submit" class="btn-primary text-xs font-bold" :disabled="savingChofer">Crear Chofer</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
