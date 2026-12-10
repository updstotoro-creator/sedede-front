<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import AppSidebar from '../components/dashboard/AppSidebar.vue'
import { dashboardService } from '../services/dashboardService'
import { deportistaService } from '../services/deportistaService'
import { asociacionService } from '../services/asociacionService'
import { mensajeDeError } from '../utils/validaciones'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const isDeportista = computed(() => auth.user?.role?.nombre === 'deportista')
const isClub = computed(() => auth.user?.role?.nombre === 'club')
const isAsociacion = computed(() => ['asociacion', 'coordinador_asociacion'].includes(auth.user?.role?.nombre))

const titles = {
  dashboard: 'Resumen',
  'dashboard-users': 'Usuarios',
  'dashboard-roles': 'Roles',
  'dashboard-asociaciones': 'Asociaciones',
  'dashboard-clubes': 'Clubes',
  'dashboard-mi-club': 'Gestión de Mi Club y Personería Jurídica',
  'dashboard-asociacion-detalle': 'Clubes',
  'dashboard-club-detalle': 'Gestión del Club Deportivo',
  'dashboard-deportistas': 'Deportistas',
  'dashboard-tramites': 'Trámites',
  'dashboard-escenarios': 'Escenarios',
  'dashboard-tarifario': 'Tarifas',
  'dashboard-tarifario-calendario': 'Calendario de Reservas',
  'dashboard-tarifario-reservas': 'Reservas y Recibos',
  'dashboard-tarifario-tarifas': 'Tarifas',
  'dashboard-calendario-anual': 'Calendario Anual',
  'dashboard-comunidades': 'Mancomunidades y Comunidades',
  'dashboard-inventario-almacenes': 'Almacenes y Depósitos',
  'dashboard-inventario-tipos-item': 'Familias de Ítems',
  'dashboard-inventario-items': 'Catálogo de Ítems',
  'dashboard-inventario-existencias': 'Existencias de Inventario',
  'dashboard-inventario-lotes': 'Lotes de Inventario',
  'dashboard-inventario-lotes-nuevo': 'Registrar Nuevo Lote',
  'dashboard-inventario-movimientos': 'Movimientos (Kardex)',
  'dashboard-poa': 'Estructura POA',
  'dashboard-poa-dashboard': 'Dashboard de Ejecución POA',
  'dashboard-poa-planes': 'Planes Operativos Anuales (POA)',
  'dashboard-poa-actividad': 'Detalle de Actividad POA',
  'dashboard-poa-seguimiento': 'Seguimiento y Avance Físico POA',
  'dashboard-poa-techos': 'Techos Presupuestarios POA',
  'dashboard-poa-bitacora': 'Bitácora de Metas POA',
  'dashboard-buses': 'Buses, Bitácoras y Combustible SEDEDE',
  'dashboard-manuales': 'Manuales de Usuario y Guías del Sistema',
}

const isLoading = ref(true)
const errorMessage = ref('')
const metrics = ref(null)

const alertasHabilitadas = ref(auth.user?.alertas_habilitadas ?? true)
const alertasGuardando = ref(false)
const alertasError = ref('')
const alertasSwitch = ref(null)

const alertas = computed(() => metrics.value?.alertas ?? [])
const alertasTotal = computed(() => metrics.value?.alertas_total ?? 0)
const alertasPorNivel = computed(() => ({
  urgente: metrics.value?.alertas_por_nivel?.urgente ?? 0,
  advertencia: metrics.value?.alertas_por_nivel?.advertencia ?? 0,
  info: metrics.value?.alertas_por_nivel?.info ?? 0,
}))

const fechaDesde = ref('')
const fechaHasta = ref('')

// Estado para Portal Deportista
const deportistaPerfil = ref(null)
const deportistaAlertas = ref([])
const deportistaLogros = ref([])
const deportistaTramites = ref([])
const asociacionesList = ref([])
const clubesList = ref([])
const loadingClubes = ref(false)
const perfilSaving = ref(false)
const perfilSuccessMsg = ref('')
const perfilErrorMsg = ref('')

// Carga de nuevos logros deportivos por el atleta
const showModalNuevoLogro = ref(false)
const guardandoLogro = ref(false)
const nuevoLogroError = ref('')
const nuevoLogroForm = reactive({
  titulo: '',
  torneo: '',
  tipo_galardon: 'oro',
  gestion: new Date().getFullYear().toString(),
  documento_respaldo: '',
})

function abrirModalNuevoLogro() {
  nuevoLogroForm.titulo = ''
  nuevoLogroForm.torneo = ''
  nuevoLogroForm.tipo_galardon = 'oro'
  nuevoLogroForm.gestion = new Date().getFullYear().toString()
  nuevoLogroForm.documento_respaldo = ''
  nuevoLogroError.value = ''
  showModalNuevoLogro.value = true
}

async function guardarNuevoLogro() {
  if (!nuevoLogroForm.titulo) {
    nuevoLogroError.value = 'El título del logro es obligatorio.'
    return
  }
  guardandoLogro.value = true
  nuevoLogroError.value = ''
  try {
    await deportistaService.cargarMiLogro(nuevoLogroForm)
    showModalNuevoLogro.value = false
    await fetchDeportistaData()
  } catch (err) {
    nuevoLogroError.value = mensajeDeError(err, 'Error al registrar el logro')
  } finally {
    guardandoLogro.value = false
  }
}

const perfilForm = reactive({
  nombres: '',
  apellidos: '',
  ci: '',
  expedido: 'CH',
  fecha_nacimiento: '',
  telefono: '',
  direccion: '',
  asociacion_id: '',
  club_id: '',
  sigep_cuenta: '',
  tutor_nombre: '',
  tutor_ci: '',
  tutor_telefono: '',
})

const deportistaEdad = computed(() => {
  if (!perfilForm.fecha_nacimiento) return null
  const hoy = new Date()
  const nac = new Date(perfilForm.fecha_nacimiento)
  let edad = hoy.getFullYear() - nac.getFullYear()
  const m = hoy.getMonth() - nac.getMonth()
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--
  return edad
})

const esMenorDeportista = computed(() => {
  return deportistaEdad.value !== null && deportistaEdad.value < 18
})

function setPresetFecha(preset) {
  const hoy = new Date()
  if (preset === 'hoy') {
    const str = hoy.toISOString().split('T')[0]
    fechaDesde.value = str
    fechaHasta.value = str
  } else if (preset === 'mes') {
    const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
    const fin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)
    fechaDesde.value = inicio.toISOString().split('T')[0]
    fechaHasta.value = fin.toISOString().split('T')[0]
  } else if (preset === 'anio') {
    fechaDesde.value = `${hoy.getFullYear()}-01-01`
    fechaHasta.value = `${hoy.getFullYear()}-12-31`
  } else if (preset === 'todo') {
    fechaDesde.value = ''
    fechaHasta.value = ''
  }
  fetchMetrics()
}

async function fetchMetrics({ silent = false } = {}) {
  if (!silent) {
    isLoading.value = true
    errorMessage.value = ''
  }
  try {
    const params = {}
    if (fechaDesde.value) params.fecha_desde = fechaDesde.value
    if (fechaHasta.value) params.fecha_hasta = fechaHasta.value

    const res = await dashboardService.getExecutiveMetrics(params)
    metrics.value = res
    alertasHabilitadas.value = res.alertas_habilitadas ?? true
    alertasError.value = ''
  } catch (e) {
    if (silent) throw e
    errorMessage.value = e.response?.data?.error || 'Error al cargar datos'
  } finally {
    if (!silent) isLoading.value = false
  }
}

async function fetchDeportistaData() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const res = await deportistaService.getMiPerfil()
    const dep = res.data || res.deportista || {}
    deportistaPerfil.value = dep
    deportistaAlertas.value = res.alertas || []
    deportistaLogros.value = res.logros || []
    deportistaTramites.value = res.tramites || []

    // Llenar formulario de perfil
    perfilForm.nombres = dep.nombres || ''
    perfilForm.apellidos = dep.apellidos || ''
    perfilForm.ci = dep.ci || ''
    perfilForm.expedido = dep.expedido || 'CH'
    perfilForm.fecha_nacimiento = dep.fecha_nacimiento ? dep.fecha_nacimiento.split('T')[0] : ''
    perfilForm.telefono = dep.telefono || ''
    perfilForm.direccion = dep.direccion || ''
    perfilForm.asociacion_id = dep.asociacion_id ? Number(dep.asociacion_id) : ''
    perfilForm.club_id = dep.club_id ? Number(dep.club_id) : ''
    perfilForm.sigep_cuenta = dep.sigep_cuenta || ''
    perfilForm.tutor_nombre = dep.tutor_nombre || ''
    perfilForm.tutor_ci = dep.tutor_ci || ''
    perfilForm.tutor_telefono = dep.tutor_telefono || ''

    // Cargar catálogo de asociaciones
    try {
      const asocsRes = await asociacionService.list()
      asociacionesList.value = Array.isArray(asocsRes) ? asocsRes : []
    } catch (err) {
      console.error('Error cargando asociaciones:', err)
      asociacionesList.value = []
    }

    // Cargar clubes de la asociación actual
    if (perfilForm.asociacion_id) {
      await loadClubesPorAsociacion(perfilForm.asociacion_id)
    }
  } catch (e) {
    console.error('Error al cargar datos del deportista:', e)
    errorMessage.value = e.response?.data?.error || 'No se pudo cargar la información de tu perfil.'
  } finally {
    isLoading.value = false
  }
}

async function loadClubesPorAsociacion(asocId) {
  if (!asocId) {
    clubesList.value = []
    return
  }
  loadingClubes.value = true
  try {
    const clubsRes = await asociacionService.listClubes(asocId)
    clubesList.value = Array.isArray(clubsRes) ? clubsRes : []
  } catch (e) {
    console.error('Error al cargar clubes:', e)
    clubesList.value = []
  } finally {
    loadingClubes.value = false
  }
}

async function onAsociacionChange() {
  perfilForm.club_id = ''
  if (perfilForm.asociacion_id) {
    await loadClubesPorAsociacion(perfilForm.asociacion_id)
  } else {
    clubesList.value = []
  }
}

async function guardarPerfilDeportista() {
  perfilSuccessMsg.value = ''
  perfilErrorMsg.value = ''

  // El campo se muestra como obligatorio ("Club Perteneciente *"): si la
  // asociación tiene clubes, no se guarda sin elegir uno.
  if (clubesList.value.length > 0 && !perfilForm.club_id) {
    perfilErrorMsg.value = 'Seleccione el club al que pertenece.'
    return
  }

  perfilSaving.value = true
  try {
    const res = await deportistaService.updateMiPerfil({ ...perfilForm })
    perfilSuccessMsg.value = '✓ Tu perfil y afiliación deportiva fueron actualizados con éxito.'
    if (res.data) {
      deportistaPerfil.value = res.data
    }
    setTimeout(() => {
      perfilSuccessMsg.value = ''
    }, 4500)
  } catch (e) {
    // Un 422 de Laravel trae el detalle por campo en `errors`.
    const errores = e.response?.data?.errors
    const primero = errores ? Object.values(errores).flat()[0] : null
    perfilErrorMsg.value = primero || e.response?.data?.error || 'Error al actualizar el perfil. Verifique los campos obligatorios.'
  } finally {
    perfilSaving.value = false
  }
}

function formatMoney(amount) {
  if (!amount) return '0,00'
  return Number(amount).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const ALERTA_ESTILOS = {
  urgente: {
    card: 'border-red-200 bg-red-50',
    badge: 'bg-red-100 text-red-700',
  },
  advertencia: {
    card: 'border-amber-200 bg-amber-50',
    badge: 'bg-amber-100 text-amber-700',
  },
  info: {
    card: 'border-blue-200 bg-blue-50',
    badge: 'bg-blue-100 text-blue-700',
  },
}

function estiloAlerta(nivel) {
  return ALERTA_ESTILOS[nivel] ?? ALERTA_ESTILOS.info
}

function formatFechaAlerta(fecha) {
  if (!fecha) return ''
  const valor = new Date(String(fecha).replace(' ', 'T'))
  if (Number.isNaN(valor.getTime())) return ''
  return valor.toLocaleDateString('es-BO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

async function toggleAlertas() {
  if (alertasGuardando.value) return

  const nuevoValor = !alertasHabilitadas.value
  alertasGuardando.value = true
  alertasError.value = ''

  try {
    try {
      const usuario = await auth.actualizarAlertas(nuevoValor)
      alertasHabilitadas.value = usuario?.alertas_habilitadas ?? nuevoValor
    } catch {
      alertasError.value = 'No se pudo guardar la preferencia de alertas. Intenta nuevamente.'
      return
    }

    if (alertasHabilitadas.value) {
      try {
        await fetchMetrics({ silent: true })
      } catch {
        alertasError.value = 'La preferencia se guardó, pero no se pudieron actualizar las alertas. Recarga la página para intentarlo de nuevo.'
      }
    } else {
      metrics.value = {
        ...metrics.value,
        alertas: [],
        alertas_total: 0,
        alertas_por_nivel: { urgente: 0, advertencia: 0, info: 0 },
        alertas_habilitadas: false,
      }
    }
  } finally {
    alertasGuardando.value = false
    await nextTick()
    alertasSwitch.value?.focus()
  }
}

function navTo(path) {
  router.push(path)
}

onMounted(() => {
  if (isDeportista.value) {
    fetchDeportistaData()
  } else if (isAsociacion.value) {
    router.replace(
      auth.user?.asociacion_id
        ? `/dashboard/asociaciones/${auth.user.asociacion_id}`
        : { name: 'dashboard-aprobacion-deportistas' }
    )
  } else if (isClub.value) {
    router.replace({ name: 'dashboard-mi-club' })
  } else {
    fetchMetrics()
  }
})

// DashboardView es el layout de todas las rutas del panel: no se vuelve a
// montar al ir a Trámites y regresar, así que el perfil mostraba datos de la
// primera carga ("No tienes trámites" con solicitudes ya registradas). Se
// recarga cada vez que se vuelve al resumen.
watch(
  () => route.name,
  (nombre, anterior) => {
    if (nombre === 'dashboard' && anterior && anterior !== 'dashboard' && isDeportista.value) {
      fetchDeportistaData()
    }
  },
)
</script>

<template>
  <div class="flex bg-paper min-h-screen">
    <!-- Sidebar de Navegación Lateral -->
    <AppSidebar />

    <div class="flex-1 flex flex-col min-w-0">
      <!-- Header Superior Limpio Fijo -->
      <header class="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200 bg-surface/95 backdrop-blur-sm px-8 py-4 shadow-sm">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">SEDEDE CHUQUISACA</p>
          <h1 class="font-display text-xl font-bold text-slate-900">
            {{ isDeportista && route.name === 'dashboard' ? 'Portal del Atleta & Trámites' : (titles[route.name] ?? 'Panel') }}
          </h1>
        </div>

        <div class="flex items-center gap-3">
          <!-- Ícono de Interrogación (?) que manda al view de los manuales -->
          <router-link
            to="/dashboard/manuales"
            class="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-brand-50 hover:border-brand-300 hover:text-brand-800 px-3 py-1.5 text-xs font-bold text-slate-700 transition shadow-2xs group"
            title="Manuales de Usuario y Guías del Sistema"
          >
            <span class="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white font-extrabold text-xs shadow-xs group-hover:bg-brand-700 transition-colors">?</span>
            <span class="hidden sm:inline font-semibold">Manuales & Ayuda</span>
          </router-link>

          <!-- Perfil si es deportista -->
          <div v-if="isDeportista && deportistaPerfil" class="flex items-center gap-3 pl-2 border-l border-slate-200">
            <div class="text-right hidden sm:block">
              <p class="text-xs font-bold text-slate-800">{{ deportistaPerfil.nombres }} {{ deportistaPerfil.apellidos }}</p>
              <p class="text-[11px] text-brand-700 font-semibold">{{ deportistaPerfil.disciplina }} · {{ deportistaPerfil.asociacion?.sigla || 'Deportista' }}</p>
            </div>
            <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-800 font-bold text-xs border border-brand-300">
              {{ deportistaPerfil.nombres?.[0] }}{{ deportistaPerfil.apellidos?.[0] }}
            </span>
          </div>

          <!-- Si no es deportista, información de usuario autenticado -->
          <div v-else class="flex items-center gap-2.5 pl-2 border-l border-slate-200">
            <div class="text-right hidden sm:block">
              <p class="text-xs font-bold text-slate-800">{{ auth.user?.name || 'Usuario' }}</p>
              <p class="text-[11px] text-slate-500 font-medium capitalize">{{ auth.user?.role?.nombre?.replace('_', ' ') || 'Autenticado' }}</p>
            </div>
            <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200">
              {{ auth.user?.name?.[0] || 'U' }}
            </span>
          </div>
        </div>
      </header>

      <!-- Área de Contenido Principal -->
      <main class="p-8 flex-1">
        <!-- VISTA RESUMEN PRINCIPAL -->
        <div v-if="route.name === 'dashboard'" class="space-y-6">

          <!-- ======================================================== -->
          <!-- 1. VISTA EXCLUSIVA PORTAL DEL DEPORTISTA                 -->
          <!-- ======================================================== -->
          <div v-if="isDeportista" class="space-y-6">
            <!-- Banner de Bienvenida Deportista -->
            <div
              class="rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-red-950/20"
              style="background: linear-gradient(135deg, #5A0B17 0%, #7A0F1F 45%, #9F1327 100%);"
            >
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold tracking-wide uppercase backdrop-blur-sm border border-white/25">
                    Etapa 1: Registro & Portal del Atleta
                  </span>
                  <span v-if="esMenorDeportista" class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[11px] font-bold shadow-sm">
                    Atleta Menor de Edad
                  </span>
                </div>
                <h1 class="text-2xl font-display font-bold tracking-tight mt-2 text-white">
                  ¡Hola, {{ deportistaPerfil?.nombres || 'Deportista' }}!
                </h1>
                <p class="text-red-100 text-xs mt-1 max-w-2xl leading-relaxed">
                  Bienvenido a tu panel integral del Servicio Departamental de Deportes. Desde aquí puedes tramitar apoyos económicos, premios al mérito deportivo e indumentaria según el procedimiento oficial de 17 etapas.
                </p>
              </div>

              <div class="flex flex-wrap gap-2.5 shrink-0">
                <button
                  @click="navTo('/dashboard/tramites')"
                  class="px-4 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-red-50 transition-all flex items-center gap-1.5"
                  style="background-color: #FAF8F3; color: #7A0F1F;"
                >
                  <span class="font-black text-sm">+</span>
                  <span>Nueva Solicitud de Apoyo</span>
                </button>
                <button
                  @click="navTo('/dashboard/calendario-anual')"
                  class="px-3.5 py-2 rounded-xl text-white text-xs font-semibold backdrop-blur-sm border border-white/30 hover:bg-white/20 transition-all shadow-sm"
                  style="background-color: rgba(255, 255, 255, 0.15);"
                >
                  📅 Eventos del Calendario
                </button>
              </div>
            </div>

            <!-- TARJETA DE ESTADO DE AFILIACIÓN EN 2 FASES (CLUB → ASOCIACIÓN) -->
            <div
              v-if="deportistaPerfil"
              class="rounded-xl border p-4 shadow-sm bg-white"
              :class="{
                'border-emerald-300 bg-emerald-50/50': deportistaPerfil.estado_afiliacion_asociacion === 'aceptado',
                'border-amber-300 bg-amber-50/50': deportistaPerfil.estado_afiliacion_asociacion === 'pendiente',
                'border-red-300 bg-red-50/50': deportistaPerfil.estado_afiliacion_asociacion === 'rechazado' || deportistaPerfil.estado_afiliacion_club === 'rechazado'
              }"
            >
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span class="text-2xl">
                    {{ deportistaPerfil.estado_afiliacion_asociacion === 'aceptado' ? '✅' : (deportistaPerfil.estado_afiliacion_club === 'aceptado' ? '⏳' : '📋') }}
                  </span>
                  <div>
                    <h3 class="font-display text-sm font-bold text-slate-900">
                      Estado de Afiliación Departamental (2 Fases)
                    </h3>
                    <p class="text-xs text-slate-600 mt-0.5">
                      <span v-if="deportistaPerfil.estado_afiliacion_asociacion === 'aceptado'" class="text-emerald-700 font-bold">
                        ✓ ¡Afiliación Vigente! Has sido validado y dado de alta oficialmente por tu Asociación Departamental.
                      </span>
                      <span v-else-if="deportistaPerfil.estado_afiliacion_club === 'aceptado'" class="text-amber-800 font-medium">
                        ✓ Visto Bueno concedido por tu Club. Tu solicitud se encuentra actualmente en revisión por la Asociación Departamental para darte el alta formal.
                      </span>
                      <span v-else-if="deportistaPerfil.estado_afiliacion_club === 'rechazado'" class="text-red-700 font-medium">
                        ⚠️ Tu solicitud de adscripción fue observada por tu Club: {{ deportistaPerfil.observaciones_club || 'Contacta a tu directiva.' }}
                      </span>
                      <span v-else class="text-amber-800 font-medium">
                        ⏳ En espera del Visto Bueno inicial de tu Club Deportivo ({{ deportistaPerfil.club?.nombre || 'Club registrado' }}). Una vez aprobado, pasará a tu Asociación.
                      </span>
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <span
                    class="rounded-full px-3 py-1 text-xs font-bold"
                    :class="{
                      'bg-emerald-100 text-emerald-800 border border-emerald-300': deportistaPerfil.estado_afiliacion_club === 'aceptado',
                      'bg-amber-100 text-amber-800 border border-amber-300': deportistaPerfil.estado_afiliacion_club === 'pendiente',
                      'bg-red-100 text-red-800 border border-red-300': deportistaPerfil.estado_afiliacion_club === 'rechazado'
                    }"
                  >
                    Fase 1 Club: {{ deportistaPerfil.estado_afiliacion_club === 'aceptado' ? '✓ Aprobado' : (deportistaPerfil.estado_afiliacion_club === 'rechazado' ? '✕ Observado' : '⏳ Pendiente') }}
                  </span>
                  <span
                    class="rounded-full px-3 py-1 text-xs font-bold"
                    :class="{
                      'bg-emerald-100 text-emerald-800 border border-emerald-300': deportistaPerfil.estado_afiliacion_asociacion === 'aceptado',
                      'bg-amber-100 text-amber-800 border border-amber-300': deportistaPerfil.estado_afiliacion_asociacion === 'pendiente',
                      'bg-red-100 text-red-800 border border-red-300': deportistaPerfil.estado_afiliacion_asociacion === 'rechazado'
                    }"
                  >
                    Fase 2 Asoc: {{ deportistaPerfil.estado_afiliacion_asociacion === 'aceptado' ? '✓ Validado (Alta)' : (deportistaPerfil.estado_afiliacion_asociacion === 'rechazado' ? '✕ Observado' : '⏳ Pendiente') }}
                  </span>
                </div>
              </div>
            </div>

            <!-- SECCIÓN DE ALERTAS ACTIVAS POR ETAPAS -->
            <div v-if="deportistaAlertas && deportistaAlertas.length > 0" class="space-y-3">
              <h2 class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <span>⚠️ Notificaciones y Alertas de Trámites</span>
                <span class="rounded-full bg-red-100 text-red-700 px-2 py-0.2 text-[10px] font-bold">{{ deportistaAlertas.length }}</span>
              </h2>

              <div class="grid gap-3">
                <div
                  v-for="(alerta, idx) in deportistaAlertas"
                  :key="idx"
                  class="rounded-xl border p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  :class="{
                    'border-amber-400 bg-amber-50 text-amber-900': alerta.tipo === 'danger' || alerta.tipo === 'warning',
                    'border-emerald-300 bg-emerald-50 text-emerald-900': alerta.tipo === 'success',
                    'border-blue-300 bg-blue-50 text-blue-900': alerta.tipo !== 'danger' && alerta.tipo !== 'warning' && alerta.tipo !== 'success'
                  }"
                >
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span class="rounded px-2 py-0.5 text-[10px] font-mono font-bold"
                        :class="alerta.tipo === 'danger' ? 'bg-amber-200 text-amber-900' : 'bg-white/60 text-slate-800'"
                      >
                        {{ alerta.codigo_tramite }}
                      </span>
                      <span class="font-bold text-xs">{{ alerta.titulo }}</span>
                      <span class="text-[11px] font-semibold opacity-75">· Etapa {{ alerta.etapa }}</span>
                    </div>
                    <p class="text-xs font-medium">{{ alerta.mensaje }}</p>
                  </div>

                  <div class="shrink-0 flex items-center gap-2">
                    <button
                      @click="navTo('/dashboard/tramites')"
                      class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
                      :class="alerta.tipo === 'danger' ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-slate-800 hover:bg-slate-900 text-white'"
                    >
                      {{ alerta.accion_texto || 'Ver Trámite' }} →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- CUADRICULA: PERFIL CON SELECTORES (IZQUIERDA) + LOGROS Y TRÁMITES (DERECHA) -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

              <!-- COLUMNA 1 & 2: FORMULARIO DE PERFIL Y AFILIACIÓN (SELECTORES ESTRICTOS) -->
              <div class="lg:col-span-2 space-y-6">
                <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                    <div>
                      <h2 class="text-base font-display font-bold text-slate-900">Perfil y Afiliación Deportiva</h2>
                      <p class="text-xs text-slate-500">Mantén tus datos y vinculación asociativa actualizados para validar tus solicitudes.</p>
                    </div>
                    <span class="rounded-lg bg-brand-50 border border-brand-200 text-brand-800 px-3 py-1 text-xs font-bold">
                      C.I. {{ perfilForm.ci }} {{ perfilForm.expedido }}
                    </span>
                  </div>

                  <form @submit.prevent="guardarPerfilDeportista" class="space-y-5">
                    <!-- Mensajes de feedback -->
                    <div v-if="perfilSuccessMsg" class="rounded-lg bg-emerald-50 border border-emerald-300 p-3 text-xs text-emerald-800 font-semibold">
                      {{ perfilSuccessMsg }}
                    </div>
                    <div v-if="perfilErrorMsg" class="rounded-lg bg-red-50 border border-red-300 p-3 text-xs text-red-800 font-semibold">
                      {{ perfilErrorMsg }}
                    </div>

                    <!-- Datos Personales -->
                    <div>
                      <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">1. Datos Personales</h3>
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">Nombres *</label>
                          <input v-model="perfilForm.nombres" type="text" required class="input-field text-xs" />
                        </div>
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">Apellidos *</label>
                          <input v-model="perfilForm.apellidos" type="text" required class="input-field text-xs" />
                        </div>
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">Cédula de Identidad *</label>
                          <div class="flex gap-2">
                            <input v-model="perfilForm.ci" type="text" required class="input-field text-xs flex-1" />
                            <select v-model="perfilForm.expedido" class="input-field text-xs w-20">
                              <option value="CH">CH</option>
                              <option value="LP">LP</option>
                              <option value="CB">CB</option>
                              <option value="SC">SC</option>
                              <option value="OR">OR</option>
                              <option value="PT">PT</option>
                              <option value="TJ">TJ</option>
                              <option value="BN">BN</option>
                              <option value="PA">PA</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">Fecha de Nacimiento *</label>
                          <input v-model="perfilForm.fecha_nacimiento" type="date" required class="input-field text-xs" />
                          <p v-if="deportistaEdad !== null" class="text-[11px] mt-1 text-slate-500">
                            Edad calculada: <strong>{{ deportistaEdad }} años</strong>
                            <span v-if="esMenorDeportista" class="text-amber-700 font-bold ml-1">(Menor de edad)</span>
                          </p>
                        </div>
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">Teléfono / WhatsApp</label>
                          <input v-model="perfilForm.telefono" type="text" placeholder="Ej. 71234567" class="input-field text-xs" />
                        </div>
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">Dirección / Domicilio</label>
                          <input v-model="perfilForm.direccion" type="text" placeholder="Calle / Zona" class="input-field text-xs" />
                        </div>
                      </div>
                    </div>

                    <!-- Afiliación Institucional: ESTRICTO SELECTORES (NO TEXTO LIBRE) -->
                    <div class="pt-3 border-t border-slate-100">
                      <div class="flex items-center justify-between mb-3">
                        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">
                          2. Afiliación Institucional (Selectores Oficiales)
                        </h3>
                        <span class="text-[10px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                          ✓ Validación Asociativa Activa
                        </span>
                      </div>

                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <!-- Selector Asociación -->
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">
                            Asociación Departamental *
                          </label>
                          <select
                            v-model.number="perfilForm.asociacion_id"
                            @change="onAsociacionChange"
                            required
                            class="input-field text-xs font-semibold text-slate-800 bg-white"
                          >
                            <option value="" disabled>Seleccione Asociación Deportiva...</option>
                            <option
                              v-for="asoc in asociacionesList"
                              :key="asoc.id"
                              :value="Number(asoc.id)"
                            >
                              {{ asoc.sigla ? `[${asoc.sigla}] ` : '' }}{{ asoc.nombre }}
                            </option>
                          </select>
                          <p class="text-[10px] text-slate-400 mt-1">El calendario y visto bueno dependen de tu asociación.</p>
                        </div>

                        <!-- Selector Club (Dependiente de Asociación) -->
                        <div>
                          <label class="block text-xs font-semibold text-slate-700 mb-1">
                            Club Perteneciente *
                          </label>
                          <select
                            v-model.number="perfilForm.club_id"
                            required
                            :disabled="!perfilForm.asociacion_id || loadingClubes"
                            class="input-field text-xs font-semibold text-slate-800 disabled:bg-slate-100 disabled:text-slate-400 bg-white"
                          >
                            <option value="" disabled>
                              {{ loadingClubes ? 'Cargando clubes...' : (perfilForm.asociacion_id ? (clubesList.length ? 'Seleccione su Club...' : 'No hay clubes en esta asociación') : 'Primero elija una asociación') }}
                            </option>
                            <option
                              v-for="club in clubesList"
                              :key="club.id"
                              :value="Number(club.id)"
                            >
                              {{ club.sigla ? `[${club.sigla}] ` : '' }}{{ club.nombre }}
                            </option>
                          </select>
                          <p class="text-[10px] text-slate-400 mt-1">Listado dinámico oficial según la asociación seleccionada.</p>
                        </div>

                        <!-- Cuenta SIGEP -->
                        <div class="sm:col-span-2">
                          <label class="block text-xs font-semibold text-slate-700 mb-1">
                            Cuenta SIGEP / Número de Cuenta Registrada
                          </label>
                          <input
                            v-model="perfilForm.sigep_cuenta"
                            type="text"
                            placeholder="Ej. SIGEP-BO-100000458921"
                            class="input-field text-xs font-mono"
                          />
                          <p class="text-[10px] text-slate-400 mt-1">Cuenta oficial para acreditación directa en etapa de pago.</p>
                        </div>
                      </div>
                    </div>

                    <!-- Datos del Tutor (si es menor de edad) -->
                    <div v-if="esMenorDeportista" class="pt-3 border-t border-slate-100 bg-amber-50/60 -mx-6 px-6 py-4 rounded-xl border border-amber-200">
                      <div class="flex items-center gap-2 mb-2">
                        <span class="text-amber-800 font-bold text-xs">⚠️ Datos del Padre, Madre o Tutor Legal</span>
                        <span class="text-[10px] text-amber-700">(Obligatorio por minoría de edad)</span>
                      </div>
                      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label class="block text-[11px] font-semibold text-slate-700 mb-1">Nombre Completo del Tutor *</label>
                          <input v-model="perfilForm.tutor_nombre" type="text" :required="esMenorDeportista" class="input-field text-xs bg-white" placeholder="Ej. Roberto Flores V." />
                        </div>
                        <div>
                          <label class="block text-[11px] font-semibold text-slate-700 mb-1">C.I. del Tutor *</label>
                          <input v-model="perfilForm.tutor_ci" type="text" :required="esMenorDeportista" class="input-field text-xs bg-white" placeholder="Ej. 3489123 CH" />
                        </div>
                        <div>
                          <label class="block text-[11px] font-semibold text-slate-700 mb-1">Teléfono del Tutor *</label>
                          <input v-model="perfilForm.tutor_telefono" type="text" :required="esMenorDeportista" class="input-field text-xs bg-white" placeholder="Ej. 72891234" />
                        </div>
                      </div>
                    </div>

                    <!-- Botón de Guardar Perfil -->
                    <div class="pt-3 border-t border-slate-100 flex justify-end">
                      <button
                        type="submit"
                        :disabled="perfilSaving"
                        class="btn-primary flex items-center gap-2 text-xs font-bold px-5 py-2.5 shadow-sm"
                      >
                        <span v-if="perfilSaving">Guardando datos...</span>
                        <span v-else>Guardar Cambios de Perfil</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <!-- COLUMNA 3: ESPACIO DE LOGROS FECHADOS Y TRÁMITES -->
              <div class="space-y-6">

                <!-- TARJETA: LOGROS FECHADOS DEL DEPORTISTA -->
                <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div>
                      <h3 class="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <span>🏆 Logros y Galardones</span>
                      </h3>
                      <p class="text-[11px] text-slate-400">Historial acreditado y méritos deportivos</p>
                    </div>
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        @click="abrirModalNuevoLogro"
                        class="btn-primary text-[10px] font-bold py-1 px-2.5 bg-brand-700 hover:bg-brand-800 shadow-xs flex items-center gap-1"
                      >
                        <span>+ Cargar Logro</span>
                      </button>
                      <span class="rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5">
                        {{ deportistaLogros.length }} Registrados
                      </span>
                    </div>
                  </div>

                  <div v-if="deportistaLogros.length === 0" class="text-center py-6 text-slate-400 text-xs italic">
                    Aún no cuentas con logros o trámites concluidos registrados en el sistema.
                  </div>

                  <div v-else class="space-y-3">
                    <div
                      v-for="(logro, i) in deportistaLogros"
                      :key="i"
                      class="rounded-xl border border-amber-200 bg-amber-50/50 p-3 relative pl-4 transition-all hover:border-amber-300"
                    >
                      <div class="absolute left-0 top-3 bottom-3 w-1 bg-amber-500 rounded-r"></div>
                      <div class="flex items-center justify-between text-[11px] font-semibold text-amber-800">
                        <span>{{ logro.tipo || 'Logro Deportivo' }}</span>
                        <span class="font-mono text-[10px] text-slate-500">{{ logro.fecha }}</span>
                      </div>
                      <p class="mt-1 text-xs font-bold text-slate-800">{{ logro.titulo }}</p>

                      <div class="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          v-if="logro.estado_validacion === 'validado' || logro.origen?.includes('Validado') || logro.origen?.includes('Acreditado')"
                          class="inline-flex items-center gap-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5"
                        >
                          ✓ Validado Asociación
                        </span>
                        <span
                          v-else-if="logro.estado_validacion === 'observado'"
                          class="inline-flex items-center gap-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5"
                        >
                          ⚠️ Observado Asociación
                        </span>
                        <span
                          v-else
                          class="inline-flex items-center gap-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5"
                        >
                          ⏳ Pendiente Validación Asociación
                        </span>
                      </div>

                      <div v-if="logro.monto_aprobado" class="mt-1 text-[11px] font-bold text-emerald-700">
                        Incentivo SEDEDE: Bs {{ Number(logro.monto_aprobado).toLocaleString('es-BO', {minimumFractionDigits: 2}) }}
                      </div>
                    </div>
                  </div>

                  <div class="mt-4 pt-3 border-t border-slate-100">
                    <p class="text-[10px] text-slate-400 leading-tight">
                      * Puedes registrar tus medallas y títulos deportivos para que sean validados formalmente por tu Asociación Departamental y reflejados en el ranking oficial del SEDEDE.
                    </p>
                  </div>
                </div>

                <!-- TARJETA: ESTADO RÁPIDO DE TRÁMITES -->
                <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div class="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <h3 class="font-display text-sm font-bold text-slate-900">Mis Solicitudes Activas</h3>
                    <button @click="navTo('/dashboard/tramites')" class="text-xs font-bold text-brand-600 hover:underline">
                      Ver todas →
                    </button>
                  </div>

                  <div v-if="deportistaTramites.length === 0" class="text-center py-6 text-slate-400 text-xs italic">
                    No tienes trámites en curso actualmente.
                  </div>

                  <div v-else class="space-y-2.5">
                    <div
                      v-for="tr in deportistaTramites.slice(0, 3)"
                      :key="tr.id"
                      class="rounded-xl border border-slate-200 bg-slate-50 p-3 hover:bg-brand-50/40 hover:border-brand-300 transition-all cursor-pointer"
                      @click="navTo('/dashboard/tramites')"
                    >
                      <div class="flex items-center justify-between">
                        <span class="font-mono text-[10px] font-bold text-brand-800 bg-brand-100 px-1.5 py-0.5 rounded">
                          {{ tr.codigo_tramite }}
                        </span>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          :class="{
                            'bg-amber-100 text-amber-800': tr.estado.includes('Observada'),
                            'bg-blue-100 text-blue-800': tr.estado === 'Registrada',
                            'bg-purple-100 text-purple-800': tr.estado.includes('Técnica') || tr.estado.includes('Presupuestaria'),
                            'bg-emerald-100 text-emerald-800': tr.estado.includes('Aprobada') || tr.estado.includes('Pagada') || tr.estado.includes('Concluido')
                          }"
                        >
                          Paso {{ tr.etapa_actual }}: {{ tr.estado }}
                        </span>
                      </div>
                      <p class="font-bold text-xs text-slate-800 mt-1 line-clamp-1">{{ tr.evento_nombre }}</p>
                      <div class="flex items-center justify-between mt-1 text-[11px] text-slate-500">
                        <span>{{ tr.tipo_solicitud }}</span>
                        <span class="font-bold font-mono text-slate-700">Bs {{ Number(tr.monto_solicitado).toLocaleString('es-BO', {minimumFractionDigits: 2}) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <!-- ======================================================== -->
          <!-- 2. VISTA EJECUTIVA GENERAL (PARA DIRECTORES / REVISORES) -->
          <!-- ======================================================== -->
          <div v-else class="space-y-6">
            <!-- Banner Especial para Directiva de Club Deportivo -->
            <div
              v-if="isClub"
              class="rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border border-red-950/20"
              style="background: linear-gradient(135deg, #5A0B17 0%, #7A0F1F 45%, #9F1327 100%);"
            >
              <div>
                <span class="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold tracking-wide uppercase backdrop-blur-sm border border-white/25">
                  Directiva Oficial de Club Deportivo
                </span>
                <h1 class="text-2xl font-display font-bold tracking-tight mt-2 text-white">
                  Portal de Gestión Institucional del Club
                </h1>
                <p class="text-red-100 text-xs mt-1 max-w-2xl leading-relaxed">
                  Administre la personería jurídica, documentación legal vigente y revise las solicitudes de atletas que desean afiliarse a su club.
                </p>
              </div>

              <div class="flex flex-wrap gap-2.5 shrink-0">
                <button
                  @click="navTo('/dashboard/mi-club')"
                  class="px-4 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-red-50 transition-all flex items-center gap-1.5"
                  style="background-color: #FAF8F3; color: #7A0F1F;"
                >
                  <span>🏛️ Acceder a Mi Club & Personería</span>
                </button>
              </div>
            </div>

            <!-- Banner Superior Limpio y Directo -->
            <div
              v-else
              class="rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              style="background: linear-gradient(135deg, #5A0B17 0%, #7A0F1F 45%, #9F1327 100%);"
            >
              <div>
                <h1 class="text-2xl font-display font-bold tracking-tight text-white">Resumen</h1>
                <p class="text-red-100 text-xs mt-1">
                  Recaudación, trámites, notificaciones y agenda de escenarios.
                </p>
              </div>

              <div class="flex flex-wrap gap-2">
                <button @click="navTo('/dashboard/tramites')" class="px-3 py-1.5 rounded-lg text-white text-xs font-semibold backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all" style="background-color: rgba(255, 255, 255, 0.15);">
                  Trámites
                </button>
                <button @click="navTo('/dashboard/tarifario/reservas')" class="px-3 py-1.5 rounded-lg text-white text-xs font-semibold backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all" style="background-color: rgba(255, 255, 255, 0.15);">
                  Tarifario
                </button>
                <button @click="navTo('/dashboard/calendario-anual')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-sm hover:bg-red-50 transition-all" style="background-color: #FAF8F3; color: #7A0F1F;">
                  Calendario Anual
                </button>
              </div>
            </div>

            <!-- Filtro por Rango de Fechas para Recaudación -->
            <div class="rounded-xl border border-brand-500 bg-white p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div class="flex items-center gap-2 font-bold text-slate-800">
                <span>Recaudación por Fechas:</span>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <div class="flex items-center gap-1">
                  <span class="text-slate-500">Desde:</span>
                  <input type="date" v-model="fechaDesde" @change="fetchMetrics" class="rounded-lg border-slate-300 text-xs py-1 px-2 font-semibold text-slate-800" />
                </div>
                <div class="flex items-center gap-1">
                  <span class="text-slate-500">Hasta:</span>
                  <input type="date" v-model="fechaHasta" @change="fetchMetrics" class="rounded-lg border-slate-300 text-xs py-1 px-2 font-semibold text-slate-800" />
                </div>
                <div class="flex items-center gap-1 pl-2">
                  <button @click="setPresetFecha('hoy')" class="px-2 py-1 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 rounded font-semibold text-[11px]">Hoy</button>
                  <button @click="setPresetFecha('mes')" class="px-2 py-1 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 rounded font-semibold text-[11px]">Este Mes</button>
                  <button @click="setPresetFecha('anio')" class="px-2 py-1 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 rounded font-semibold text-[11px]">2026</button>
                  <button @click="setPresetFecha('todo')" class="px-2 py-1 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 rounded font-semibold text-[11px]">Todo</button>
                </div>
              </div>
            </div>

            <!-- Indicador de Carga -->
            <div v-if="isLoading" class="p-8 text-center text-slate-500">Cargando datos...</div>
            <div v-else-if="errorMessage" role="alert" class="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {{ errorMessage }}
            </div>

            <div v-else class="space-y-6">
              <!-- Fila 1: Tarjetas KPI Limpias -->
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <!-- KPI 1: Recaudación -->
                <div class="rounded-xl border border-brand-500 bg-white p-4 shadow-sm">
                  <div class="flex justify-between items-start">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Recaudado</span>
                    <span class="text-base">💳</span>
                  </div>
                  <div class="mt-2 text-2xl font-bold font-mono text-brand-700">
                    Bs {{ formatMoney(metrics?.recaudacion?.total_recaudado) }}
                  </div>
                  <div class="mt-1 text-[11px] text-slate-500">
                    {{ metrics?.recaudacion?.total_transacciones || 0 }} pagos registrados
                  </div>
                </div>

                <!-- KPI 2: Trámites -->
                <div class="rounded-xl border border-brand-500 bg-white p-4 shadow-sm">
                  <div class="flex justify-between items-start">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Trámites de Apoyo</span>
                    <span class="text-base">📑</span>
                  </div>
                  <div class="mt-2 text-2xl font-bold font-mono text-slate-900">
                    {{ metrics?.tramites?.total_tramites || 0 }}
                  </div>
                  <div class="mt-1 text-[11px] text-amber-600 font-semibold">
                    {{ metrics?.tramites?.en_revision || 0 }} en curso
                  </div>
                </div>

                <!-- KPI 3: Monto Apoyado -->
                <div class="rounded-xl border border-brand-500 bg-white p-4 shadow-sm">
                  <div class="flex justify-between items-start">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Presupuesto Apoyos</span>
                    <span class="text-base">🏆</span>
                  </div>
                  <div class="mt-2 text-2xl font-bold font-mono text-slate-900">
                    Bs {{ formatMoney(metrics?.tramites?.monto_aprobado_total) }}
                  </div>
                  <div class="mt-1 text-[11px] text-slate-500">
                    Monto aprobado acumulado
                  </div>
                </div>

                <!-- KPI 4: Escenarios Ocupados -->
                <div class="rounded-xl border border-brand-500 bg-white p-4 shadow-sm">
                  <div class="flex justify-between items-start">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Eventos en Agenda</span>
                    <span class="text-base">🏟️</span>
                  </div>
                  <div class="mt-2 text-2xl font-bold font-mono text-slate-900">
                    {{ metrics?.escenarios?.total_reservas_activas || 0 }}
                  </div>
                  <div class="mt-1 text-[11px] text-slate-500">
                    Reservas y eventos oficiales
                  </div>
                </div>
              </div>

              <!-- Resumen Rápido de Inventario y Almacenes -->
              <section
                v-if="metrics?.kpis_inventario"
                class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 class="text-xs font-bold uppercase tracking-widest text-slate-500">
                      📦 Inventario y Almacenes en Tiempo Real
                    </h4>
                    <p class="text-xs text-slate-400">
                      Estado consolidado de depósitos, artículos, mínimos y lotes próximos a vencer.
                    </p>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button @click="navTo('/dashboard/inventario/almacenes')" class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100">Almacenes</button>
                    <button @click="navTo('/dashboard/inventario/existencias')" class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50">Existencias</button>
                    <button @click="navTo('/dashboard/inventario/lotes')" class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50">Lotes</button>
                    <button @click="navTo('/dashboard/inventario/movimientos')" class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50">Kardex</button>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div class="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Almacenes</span>
                    <div class="text-lg font-bold font-mono text-slate-800">{{ metrics.kpis_inventario.almacenes_activos }}</div>
                  </div>
                  <div class="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Ítems con Stock</span>
                    <div class="text-lg font-bold font-mono text-emerald-700">{{ metrics.kpis_inventario.con_stock }} / {{ metrics.kpis_inventario.items_activos }}</div>
                  </div>
                  <div class="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Bajo Mínimo</span>
                    <div class="text-lg font-bold font-mono" :class="metrics.kpis_inventario.bajo_minimo > 0 ? 'text-orange-600' : 'text-slate-700'">
                      {{ metrics.kpis_inventario.bajo_minimo }}
                    </div>
                  </div>
                  <div class="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Lotes por Vencer</span>
                    <div class="text-lg font-bold font-mono" :class="metrics.kpis_inventario.lotes_por_vencer > 0 ? 'text-amber-600' : 'text-slate-700'">
                      {{ metrics.kpis_inventario.lotes_por_vencer }}
                    </div>
                  </div>
                  <div class="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Movimientos (Mes)</span>
                    <div class="text-lg font-bold font-mono text-indigo-700">{{ metrics.kpis_inventario.movimientos_mes }}</div>
                  </div>
                </div>
              </section>

              <!-- Centro de Alertas -->
              <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div class="flex items-center gap-2">
                      <h4 class="text-xs font-bold uppercase tracking-widest text-slate-400">Centro de Alertas</h4>
                      <span
                        v-if="alertasHabilitadas"
                        class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-800"
                      >
                        {{ alertasTotal }}
                      </span>
                    </div>
                    <p class="mt-1 text-sm text-slate-500">
                      {{ alertasHabilitadas
                        ? 'Situaciones que requieren atención en los módulos del SEDEDE.'
                        : 'Las alertas están ocultas y no se calculan mientras el switch esté apagado.' }}
                    </p>
                  </div>

                  <div class="flex items-center gap-3">
                    <span
                      class="text-xs font-semibold"
                      :class="alertasHabilitadas ? 'text-brand-800' : 'text-slate-400'"
                    >
                      {{ alertasHabilitadas ? 'Alertas activas' : 'Alertas desactivadas' }}
                    </span>
                    <button
                      ref="alertasSwitch"
                      type="button"
                      role="switch"
                      :aria-checked="alertasHabilitadas"
                      aria-label="Mostrar alertas del dashboard"
                      :disabled="alertasGuardando"
                      class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                      :class="alertasHabilitadas ? 'bg-brand-800' : 'bg-slate-300'"
                      @click="toggleAlertas"
                    >
                      <span
                        class="inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform"
                        :class="alertasHabilitadas ? 'translate-x-5' : 'translate-x-0'"
                      />
                    </button>
                  </div>
                </div>

                <p
                  v-if="alertasError"
                  role="alert"
                  class="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                >
                  {{ alertasError }}
                </p>

                <div v-if="alertasHabilitadas" class="mt-5">
                  <div class="mb-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span class="rounded-full bg-red-50 px-2 py-0.5 text-red-700">
                      {{ alertasPorNivel.urgente }} urgentes
                    </span>
                    <span class="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">
                      {{ alertasPorNivel.advertencia }} advertencias
                    </span>
                    <span class="rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">
                      {{ alertasPorNivel.info }} informativas
                    </span>
                  </div>

                  <div v-if="alertas.length > 0" class="space-y-3">
                    <article
                      v-for="alerta in alertas"
                      :key="alerta.id"
                      class="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between"
                      :class="estiloAlerta(alerta.nivel).card"
                    >
                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                          <span
                            class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                            :class="estiloAlerta(alerta.nivel).badge"
                          >
                            {{ alerta.nivel }}
                          </span>
                          <span class="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                            {{ alerta.tipo }}
                          </span>
                          <h5 class="text-sm font-bold text-slate-900">{{ alerta.titulo }}</h5>
                        </div>
                        <p class="mt-1.5 text-xs font-medium leading-relaxed text-slate-600">
                          {{ alerta.mensaje }}
                        </p>
                      </div>
                      <time class="shrink-0 text-[11px] font-semibold text-slate-400">
                        {{ formatFechaAlerta(alerta.fecha) }}
                      </time>
                    </article>

                    <p
                      v-if="alertasTotal > alertas.length"
                      class="text-right text-[11px] font-semibold text-slate-400"
                    >
                      Mostrando {{ alertas.length }} de {{ alertasTotal }}
                    </p>
                  </div>

                  <div
                    v-else
                    class="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center"
                  >
                    <p class="text-sm font-semibold text-slate-600">Sin alertas activas</p>
                    <p class="mt-1 text-xs text-slate-400">
                      No hay situaciones pendientes por atender en este momento.
                    </p>
                  </div>
                </div>

                <div
                  v-else
                  class="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center"
                >
                  <p class="text-sm font-semibold text-slate-600">Alertas desactivadas</p>
                  <p class="mt-1 text-xs text-slate-400">
                    Activa el switch para volver a ver y calcular las alertas del dashboard.
                  </p>
                </div>
              </section>

              <!-- Accesos Rápidos -->
              <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <div class="mb-4 flex items-center justify-between">
                  <h4 class="text-xs font-bold uppercase tracking-widest text-slate-400">Accesos Rápidos y Operativos</h4>
                  <span class="text-xs text-slate-400">Atajos frecuentes para gestión diaria</span>
                </div>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <button @click="navTo('/dashboard/tramites')" class="rounded-xl border border-slate-200 bg-slate-50 hover:bg-brand-50 hover:border-brand-300 p-3 text-left transition-all group">
                    <span class="block text-base">📑</span>
                    <span class="font-bold text-xs text-slate-800 group-hover:text-brand-700">Nuevo Trámite</span>
                  </button>

                  <button @click="navTo('/dashboard/tarifario/reservas')" class="rounded-xl border border-slate-200 bg-slate-50 hover:bg-brand-50 hover:border-brand-300 p-3 text-left transition-all group">
                    <span class="block text-base">💳</span>
                    <span class="font-bold text-xs text-slate-800 group-hover:text-brand-700">Cotizar Tarifario</span>
                  </button>

                  <button @click="navTo('/dashboard/calendario-anual')" class="rounded-xl border border-slate-200 bg-slate-50 hover:bg-brand-50 hover:border-brand-300 p-3 text-left transition-all group">
                    <span class="block text-base">📅</span>
                    <span class="font-bold text-xs text-slate-800 group-hover:text-brand-700">Calendario Deportivo</span>
                  </button>

                  <button @click="navTo('/dashboard/asociaciones')" class="rounded-xl border border-slate-200 bg-slate-50 hover:bg-brand-50 hover:border-brand-300 p-3 text-left transition-all group">
                    <span class="block text-base">🏆</span>
                    <span class="font-bold text-xs text-slate-800 group-hover:text-brand-700">Asociaciones</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>

        <!-- VISTA HIJA DE RUTAS DEL DASHBOARD -->
        <router-view v-else />
      </main>
    </div>

    <!-- MODAL PARA CARGAR NUEVO LOGRO DEPORTIVO -->
    <div
      v-if="showModalNuevoLogro"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
    >
      <div class="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>🏆 Cargar Nuevo Logro Deportivo</span>
            </h3>
            <p class="text-xs text-slate-500">
              Registra tu medalla o distinción para validación oficial por tu Asociación Departamental.
            </p>
          </div>
          <button
            type="button"
            @click="showModalNuevoLogro = false"
            class="text-slate-400 hover:text-slate-600 text-lg p-1"
          >
            ✕
          </button>
        </div>

        <form @submit.prevent="guardarNuevoLogro" class="mt-4 space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">
              Título o Descripción del Logro *
            </label>
            <input
              v-model="nuevoLogroForm.titulo"
              type="text"
              required
              placeholder="ej. Medalla de Oro en 100m Planos o Campeón Nacional Absoluto"
              class="input-field text-sm w-full"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                Tipo de Galardón / Medalla *
              </label>
              <select v-model="nuevoLogroForm.tipo_galardon" class="input-field text-sm w-full" required>
                <option value="oro">🥇 Medalla de Oro</option>
                <option value="plata">🥈 Medalla de Plata</option>
                <option value="bronce">🥉 Medalla de Bronce</option>
                <option value="trofeo">🏆 Trofeo / Copa / Gran Premio</option>
                <option value="merito">🎖️ Título / Récord / Mérito Deportivo</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                Año o Gestión *
              </label>
              <input
                v-model="nuevoLogroForm.gestion"
                type="text"
                placeholder="ej. 2025"
                class="input-field text-sm w-full"
                required
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">
              Torneo, Campeonato o Evento
            </label>
            <input
              v-model="nuevoLogroForm.torneo"
              type="text"
              placeholder="ej. Campeonato Nacional Sucre 2025 o Juegos Bolivarianos"
              class="input-field text-sm w-full"
            />
          </div>

          <div class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-1">
            <p class="font-bold flex items-center gap-1">
              <span>ℹ️ Protocolo de Validación Institucional</span>
            </p>
            <p class="text-[11px] leading-relaxed">
              El logro cargado pasará a estado <strong>"Pendiente de Validación"</strong> por la directiva técnica de tu Asociación Departamental. Una vez corroborada el acta oficial de competencia, sumará a tu medallero y al ranking público del SEDEDE.
            </p>
          </div>

          <div v-if="nuevoLogroError" class="rounded-lg bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
            {{ nuevoLogroError }}
          </div>

          <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              @click="showModalNuevoLogro = false"
              class="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800"
              :disabled="guardandoLogro"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="btn-primary text-xs font-bold py-2 px-5 bg-brand-700 hover:bg-brand-800 shadow-sm"
              :disabled="guardandoLogro"
            >
              <span v-if="guardandoLogro">Enviando a Validación…</span>
              <span v-else>Cargar Logro para Validación</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
