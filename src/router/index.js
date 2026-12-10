import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/',
    name: 'landing',
    component: () => import('../views/LandingView.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/registro',
    name: 'registro-publico',
    component: () => import('../views/RegistroPublicoView.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/registro/:tipo',
    name: 'registro-publico-tipo',
    component: () => import('../views/RegistroPublicoView.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/reservar',
    name: 'reservar-ambiente',
    component: () => import('../views/ReservaAmbienteView.vue'),
  },
  {
    path: '/reservar-ambiente',
    redirect: '/reservar',
  },
  {
    path: '/reserva-ambiente',
    redirect: '/reservar',
  },
  {
    path: '/reservas',
    redirect: '/reservar',
  },
  {
    path: '/manuales',
    name: 'manuales-publico',
    component: () => import('../views/ManualesView.vue'),
  },
  {
    path: '/ayuda',
    redirect: '/manuales',
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'users',
        name: 'dashboard-users',
        component: () => import('../views/UsersView.vue'),
        meta: { roles: ['admin'] },
      },
      {
        path: 'roles',
        name: 'dashboard-roles',
        component: () => import('../views/RolesView.vue'),
        meta: { roles: ['admin'] },
      },
      {
        path: 'asociaciones',
        name: 'dashboard-asociaciones',
        component: () => import('../views/AsociacionesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede'] },
      },
      {
        path: 'aprobacion-deportistas',
        name: 'dashboard-aprobacion-deportistas',
        component: () => import('../views/AprobacionDeportistasView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_asociacion', 'asociacion'] },
      },
      {
        path: 'asociaciones/:asociacionId',
        name: 'dashboard-asociacion-detalle',
        component: () => import('../views/AsociacionDetailView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_asociacion', 'asociacion'] },
      },
      {
        path: 'clubes',
        name: 'dashboard-clubes',
        component: () => import('../views/ClubesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_asociacion', 'asociacion'] },
      },
      {
        path: 'mi-club',
        name: 'dashboard-mi-club',
        component: () => import('../views/MiClubView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_asociacion', 'asociacion', 'club'] },
      },
      {
        path: 'asociaciones/:asociacionId/clubes/:clubId',
        name: 'dashboard-club-detalle',
        component: () => import('../views/MiClubView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_asociacion', 'asociacion', 'club'] },
      },
      {
        path: 'deportistas',
        name: 'dashboard-deportistas',
        component: () => import('../views/DeportistasView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_asociacion', 'asociacion', 'club', 'entrenador', 'deportista'] },
      },
      {
        path: 'escenarios',
        name: 'dashboard-escenarios',
        component: () => import('../views/EscenariosView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_eventos', 'coordinador_asociacion', 'asociacion', 'entrenador', 'invitado'] },
      },
      {
        path: 'tramites',
        name: 'dashboard-tramites',
        component: () => import('../views/TramitesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_asociacion', 'asociacion', 'club', 'deportista'] },
      },
      {
        path: 'tarifario',
        name: 'dashboard-tarifario',
        redirect: { name: 'dashboard-tarifario-tarifas' },
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_eventos', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'tarifario/calendario',
        name: 'dashboard-tarifario-calendario',
        component: () => import('../views/TarifarioCalendarioView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_eventos', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'tarifario/reservas',
        name: 'dashboard-tarifario-reservas',
        component: () => import('../views/TarifarioReservasView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_eventos', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'tarifario/tarifas',
        name: 'dashboard-tarifario-tarifas',
        component: () => import('../views/TarifarioCatalogoView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_eventos', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'calendario-anual',
        name: 'dashboard-calendario-anual',
        component: () => import('../views/CalendarioAnualView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_eventos', 'coordinador_asociacion', 'asociacion', 'deportista', 'invitado'] },
      },
      {
        path: 'comunidades',
        name: 'dashboard-comunidades',
        component: () => import('../views/MancomunidadesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'comunidades', 'representante_mancomunidad'] },
      },
      // Inventario
      {
        path: 'inventario/tipos-item',
        name: 'dashboard-inventario-tipos-item',
        component: () => import('../views/TiposItemView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_inventarios'] },
      },
      {
        path: 'inventario/items',
        name: 'dashboard-inventario-items',
        component: () => import('../views/ItemsView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_inventarios'] },
      },
      {
        path: 'inventario/almacenes',
        name: 'dashboard-inventario-almacenes',
        component: () => import('../views/AlmacenesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_inventarios'] },
      },
      {
        path: 'inventario/lotes',
        name: 'dashboard-inventario-lotes',
        component: () => import('../views/LotesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_inventarios'] },
      },
      {
        path: 'inventario/lotes/nuevo',
        name: 'dashboard-inventario-lotes-nuevo',
        component: () => import('../views/LoteNuevoView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_inventarios'] },
      },
      {
        path: 'inventario/movimientos',
        name: 'dashboard-inventario-movimientos',
        component: () => import('../views/MovimientosView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_inventarios'] },
      },
      {
        path: 'inventario/existencias',
        name: 'dashboard-inventario-existencias',
        component: () => import('../views/ExistenciasView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_inventarios'] },
      },
      // POA
      {
        path: 'poa',
        name: 'dashboard-poa',
        component: () => import('../views/PoaView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'poa/dashboard',
        name: 'dashboard-poa-dashboard',
        component: () => import('../views/PoaDashboard.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'poa/planes',
        name: 'dashboard-poa-planes',
        component: () => import('../views/PoaPlanesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'poa/actividad/:id',
        name: 'dashboard-poa-actividad',
        component: () => import('../views/PoaActividadDetail.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'poa/seguimiento',
        name: 'dashboard-poa-seguimiento',
        component: () => import('../views/PoaSeguimientoView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'poa/techos',
        name: 'dashboard-poa-techos',
        component: () => import('../views/PoaTechosView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_poa', 'encargado_contable'] },
      },
      {
        path: 'poa/bitacora',
        name: 'dashboard-poa-bitacora',
        component: () => import('../views/PoaBitacoraView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'coordinador_poa', 'encargado_contable'] },
      },
      // Formación deportiva
      {
        path: 'formacion/inscripciones',
        name: 'dashboard-formacion-inscripciones',
        component: () => import('../views/InscripcionEscuelasView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'entrenador'] },
      },
      // Parque Automotor / Buses SEDEDE
      {
        path: 'buses',
        name: 'dashboard-buses',
        component: () => import('../views/BusesView.vue'),
        meta: { roles: ['admin', 'sedede', 'personal_sedede', 'encargado_contable', 'coordinador_eventos', 'chofer'] },
      },
      // Manuales de Usuario y Guías
      {
        path: 'manuales',
        name: 'dashboard-manuales',
        component: () => import('../views/ManualesView.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

function getHomeRouteForRole(role) {
  switch (role) {
    case 'comunidades':
    case 'representante_mancomunidad':
      return 'dashboard-comunidades'
    case 'encargado_inventarios':
      return 'dashboard-inventario-almacenes'
    case 'coordinador_poa':
    case 'encargado_contable':
      return 'dashboard-poa-dashboard'
    case 'coordinador_eventos':
      return 'dashboard-escenarios'
    case 'asociacion':
    case 'coordinador_asociacion':
      return 'dashboard-aprobacion-deportistas'
    case 'club':
      return 'dashboard-mi-club'
    case 'entrenador':
      return 'dashboard-formacion-inscripciones'
    case 'chofer':
      return 'dashboard-buses'
    default:
      return 'dashboard'
  }
}

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  // Si hay token pero aún no hay usuario en memoria (recarga de la página), se restaura.
  await auth.restaurarSesion()

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const guestOnly = to.matched.some((record) => record.meta.guestOnly)

  if (requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (guestOnly && auth.isAuthenticated) {
    const role = auth.user?.role?.nombre
    return { name: getHomeRouteForRole(role) }
  }

  // Restricciones basadas en roles por ruta
  if (auth.isAuthenticated) {
    const role = auth.user?.role?.nombre

    // Asociaciones y clubes no ven el resumen financiero global del SEDEDE (/dashboard)
    if (to.name === 'dashboard') {
      if (role === 'asociacion' || role === 'coordinador_asociacion') {
        if (auth.user?.asociacion_id) {
          return `/dashboard/asociaciones/${auth.user.asociacion_id}`
        }
        return { name: 'dashboard-aprobacion-deportistas' }
      }
      if (role === 'club') {
        return { name: 'dashboard-mi-club' }
      }
    }

    // Rol comunidades: aislamiento absoluto a su módulo (permitiendo consultar los manuales de ayuda)
    if (role === 'comunidades' || role === 'representante_mancomunidad') {
      const rutasPermitidasComunidad = ['dashboard-comunidades', 'dashboard-manuales', 'manuales-publico']
      if (!rutasPermitidasComunidad.includes(to.name) && to.path !== '/dashboard/comunidades' && to.path !== '/dashboard/manuales') {
        return { name: 'dashboard-comunidades' }
      }
    }

    // Validación de roles permitidos
    const allowedRoles = to.meta?.roles
    if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
      if (role !== 'admin' && !allowedRoles.includes(role)) {
        return { name: getHomeRouteForRole(role) }
      }
    }
  }

  return true
})

export default router
