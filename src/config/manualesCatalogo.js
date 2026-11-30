/**
 * Catálogo centralizado de manuales del sistema SEDEDE Chuquisaca.
 * Separa las guías públicas (/manuales) de los manuales internos (/dashboard/manuales),
 * y filtra estrictamente cada guía por los roles con acceso real al módulo.
 */

export const ETIQUETAS_ROL = {
  admin: 'Administrador del Sistema',
  sedede: 'Funcionario Técnico SEDEDE',
  personal_sedede: 'Personal Administrativo SEDEDE',
  asociacion: 'Asociación Departamental',
  coordinador_asociacion: 'Coordinador de Asociación',
  club: 'Delegado de Club Deportivo',
  deportista: 'Deportista (Padrón RUN)',
  entrenador: 'Entrenador / Escuelas',
  representante_mancomunidad: 'Representante de Mancomunidad',
  comunidades: 'Comunidades / Mancomunidades',
  encargado_inventarios: 'Encargado de Inventarios',
  coordinador_poa: 'Coordinador POA',
  encargado_contable: 'Encargado Contable / Financiero',
  coordinador_eventos: 'Coordinador de Eventos / Escenarios',
  invitado: 'Usuario Invitado',
}

export const MANUAL_INICIAL_POR_ROL = {
  deportista: 'deportistas',
  club: 'clubes',
  asociacion: 'asociaciones',
  coordinador_asociacion: 'asociaciones',
  comunidades: 'mancomunidades',
  representante_mancomunidad: 'mancomunidades',
  encargado_inventarios: 'inventario',
  coordinador_poa: 'poa',
  encargado_contable: 'financiero',
  coordinador_eventos: 'escenarios',
  entrenador: 'escuelas',
  invitado: 'escenarios',
  sedede: 'asociaciones',
  personal_sedede: 'asociaciones',
  admin: 'administracion',
}

export const HOME_POR_ROL = {
  comunidades: '/dashboard/comunidades',
  representante_mancomunidad: '/dashboard/comunidades',
  encargado_inventarios: '/dashboard/inventario/almacenes',
  coordinador_poa: '/dashboard/poa/dashboard',
  encargado_contable: '/dashboard/poa/dashboard',
  coordinador_eventos: '/dashboard/escenarios',
  asociacion: '/dashboard/aprobacion-deportistas',
  coordinador_asociacion: '/dashboard/aprobacion-deportistas',
  club: '/dashboard/mi-club',
  entrenador: '/dashboard/formacion/inscripciones',
}

/**
 * Clases literales de Tailwind v4 para cada variante cromática (sin interpolación dinámica).
 */
export const COLOR_STYLES = {
  blue: {
    btnActive: 'bg-blue-50/90 border-blue-400 text-blue-950 shadow-xs ring-1 ring-blue-300',
    iconActive: 'bg-blue-600 text-white',
    titleActive: 'text-blue-950',
    badgeActive: 'bg-blue-200 text-blue-900',
    descActive: 'text-blue-800',
    subBorder: 'border-blue-300',
    subHover: 'hover:text-blue-700',
    ctaBtn: 'bg-blue-700 hover:bg-blue-800 text-white',
  },
  emerald: {
    btnActive: 'bg-emerald-50/90 border-emerald-400 text-emerald-950 shadow-xs ring-1 ring-emerald-300',
    iconActive: 'bg-emerald-600 text-white',
    titleActive: 'text-emerald-950',
    badgeActive: 'bg-emerald-200 text-emerald-900',
    descActive: 'text-emerald-800',
    subBorder: 'border-emerald-300',
    subHover: 'hover:text-emerald-700',
    ctaBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
  },
  rose: {
    btnActive: 'bg-rose-50/90 border-rose-400 text-rose-950 shadow-xs ring-1 ring-rose-300',
    iconActive: 'bg-rose-600 text-white',
    titleActive: 'text-rose-950',
    badgeActive: 'bg-rose-200 text-rose-900',
    descActive: 'text-rose-800',
    subBorder: 'border-rose-300',
    subHover: 'hover:text-rose-700',
    ctaBtn: 'bg-rose-700 hover:bg-rose-800 text-white',
  },
  violet: {
    btnActive: 'bg-violet-50/90 border-violet-400 text-violet-950 shadow-xs ring-1 ring-violet-300',
    iconActive: 'bg-violet-600 text-white',
    titleActive: 'text-violet-950',
    badgeActive: 'bg-violet-200 text-violet-900',
    descActive: 'text-violet-800',
    subBorder: 'border-violet-300',
    subHover: 'hover:text-violet-700',
    ctaBtn: 'bg-violet-700 hover:bg-violet-800 text-white',
  },
  purple: {
    btnActive: 'bg-purple-50/90 border-purple-400 text-purple-950 shadow-xs ring-1 ring-purple-300',
    iconActive: 'bg-purple-600 text-white',
    titleActive: 'text-purple-950',
    badgeActive: 'bg-purple-200 text-purple-900',
    descActive: 'text-purple-800',
    subBorder: 'border-purple-300',
    subHover: 'hover:text-purple-700',
    ctaBtn: 'bg-purple-700 hover:bg-purple-800 text-white',
  },
  cyan: {
    btnActive: 'bg-cyan-50/90 border-cyan-400 text-cyan-950 shadow-xs ring-1 ring-cyan-300',
    iconActive: 'bg-cyan-600 text-white',
    titleActive: 'text-cyan-950',
    badgeActive: 'bg-cyan-200 text-cyan-900',
    descActive: 'text-cyan-800',
    subBorder: 'border-cyan-300',
    subHover: 'hover:text-cyan-700',
    ctaBtn: 'bg-cyan-700 hover:bg-cyan-800 text-white',
  },
  teal: {
    btnActive: 'bg-teal-50/90 border-teal-400 text-teal-950 shadow-xs ring-1 ring-teal-300',
    iconActive: 'bg-teal-600 text-white',
    titleActive: 'text-teal-950',
    badgeActive: 'bg-teal-200 text-teal-900',
    descActive: 'text-teal-800',
    subBorder: 'border-teal-300',
    subHover: 'hover:text-teal-700',
    ctaBtn: 'bg-teal-700 hover:bg-teal-800 text-white',
  },
  orange: {
    btnActive: 'bg-orange-50/90 border-orange-400 text-orange-950 shadow-xs ring-1 ring-orange-300',
    iconActive: 'bg-orange-600 text-white',
    titleActive: 'text-orange-950',
    badgeActive: 'bg-orange-200 text-orange-900',
    descActive: 'text-orange-800',
    subBorder: 'border-orange-300',
    subHover: 'hover:text-orange-700',
    ctaBtn: 'bg-orange-700 hover:bg-orange-800 text-white',
  },
  indigo: {
    btnActive: 'bg-indigo-50/90 border-indigo-400 text-indigo-950 shadow-xs ring-1 ring-indigo-300',
    iconActive: 'bg-indigo-600 text-white',
    titleActive: 'text-indigo-950',
    badgeActive: 'bg-indigo-200 text-indigo-900',
    descActive: 'text-indigo-800',
    subBorder: 'border-indigo-300',
    subHover: 'hover:text-indigo-700',
    ctaBtn: 'bg-indigo-700 hover:bg-indigo-800 text-white',
  },
  sky: {
    btnActive: 'bg-sky-50/90 border-sky-400 text-sky-950 shadow-xs ring-1 ring-sky-300',
    iconActive: 'bg-sky-600 text-white',
    titleActive: 'text-sky-950',
    badgeActive: 'bg-sky-200 text-sky-900',
    descActive: 'text-sky-800',
    subBorder: 'border-sky-300',
    subHover: 'hover:text-sky-700',
    ctaBtn: 'bg-sky-700 hover:bg-sky-800 text-white',
  },
  slate: {
    btnActive: 'bg-slate-100 border-slate-400 text-slate-950 shadow-xs ring-1 ring-slate-300',
    iconActive: 'bg-slate-700 text-white',
    titleActive: 'text-slate-950',
    badgeActive: 'bg-slate-200 text-slate-900',
    descActive: 'text-slate-700',
    subBorder: 'border-slate-300',
    subHover: 'hover:text-slate-900',
    ctaBtn: 'bg-slate-800 hover:bg-slate-900 text-white',
  },
  amber: {
    btnActive: 'bg-amber-50/90 border-amber-400 text-amber-950 shadow-xs ring-1 ring-amber-300',
    iconActive: 'bg-amber-600 text-white',
    titleActive: 'text-amber-950',
    badgeActive: 'bg-amber-200 text-amber-900',
    descActive: 'text-amber-800',
    subBorder: 'border-amber-300',
    subHover: 'hover:text-amber-700',
    ctaBtn: 'bg-amber-700 hover:bg-amber-800 text-white',
  },
  red: {
    btnActive: 'bg-red-50/90 border-red-400 text-red-950 shadow-xs ring-1 ring-red-300',
    iconActive: 'bg-red-700 text-white',
    titleActive: 'text-red-950',
    badgeActive: 'bg-red-200 text-red-900',
    descActive: 'text-red-800',
    subBorder: 'border-red-300',
    subHover: 'hover:text-red-700',
    ctaBtn: 'bg-red-700 hover:bg-red-800 text-white',
  },
}

const ROLES_SEDEDE = ['admin', 'sedede', 'personal_sedede']
const ROLES_ASOC = ['asociacion', 'coordinador_asociacion']

export const MANUALES_CATALOGO = [
  // ======================== MÓDULOS INTERNOS POR ROL ========================
  {
    id: 'deportistas',
    categoria: 'interno',
    titulo: 'Portal del Atleta y Padrón',
    badge: 'Deportistas',
    descripcion: 'Portal personal del atleta, estado de afiliación, logros y padrón general RUN.',
    icono: '🏃',
    color: 'rose',
    roles: [...ROLES_SEDEDE, ...ROLES_ASOC, 'club', 'entrenador', 'deportista'],
    anclas: [
      { id: 'deportistas-resumen', label: 'Resumen y Alcance' },
      { id: 'deportistas-flujo', label: 'Afiliación en 2 Fases' },
      { id: 'deportistas-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'deportistas-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: (rol) =>
      rol === 'deportista'
        ? { label: 'Ir a Mi Panel de Atleta', to: '/dashboard' }
        : { label: 'Ir al Padrón de Deportistas', to: '/dashboard/deportistas' },
  },
  {
    id: 'clubes',
    categoria: 'interno',
    titulo: 'Clubes Deportivos (Fase 1)',
    badge: 'Clubes',
    descripcion: 'Gestión de Mi Club, aceptación de atletas (Fase 1), personería y supervisión.',
    icono: '🛡️',
    color: 'violet',
    roles: [...ROLES_SEDEDE, ...ROLES_ASOC, 'club'],
    anclas: [
      { id: 'clubes-resumen', label: 'Mi Club vs Directorio' },
      { id: 'clubes-flujo', label: 'Ciclo Legal y Fase 1' },
      { id: 'clubes-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'clubes-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: (rol) =>
      rol === 'club'
        ? { label: 'Ir a Mi Club', to: '/dashboard/mi-club' }
        : { label: 'Ir a Clubes', to: '/dashboard/clubes' },
  },
  {
    id: 'asociaciones',
    categoria: 'interno',
    titulo: 'Asociaciones Deportivas (Fase 2)',
    badge: 'Asociaciones',
    descripcion: 'Alta oficial de atletas (Fase 2), clubes afiliados y administración departamental.',
    icono: '🏛️',
    color: 'purple',
    roles: [...ROLES_SEDEDE, ...ROLES_ASOC],
    anclas: [
      { id: 'asociaciones-resumen', label: 'Alcance por Rol' },
      { id: 'asociaciones-flujo', label: 'Tablero de Aprobación (Fase 2)' },
      { id: 'asociaciones-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'asociaciones-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: (rol) =>
      ROLES_ASOC.includes(rol)
        ? { label: 'Ir a Aprobación de Atletas', to: '/dashboard/aprobacion-deportistas' }
        : { label: 'Ir a Asociaciones', to: '/dashboard/asociaciones' },
  },
  {
    id: 'tramites',
    categoria: 'interno',
    titulo: 'Trámites y Apoyos (17 Etapas)',
    badge: 'Trámites',
    descripcion: 'Solicitudes de apoyo económico y material deportivo con seguimiento en 17 etapas.',
    icono: '📄',
    color: 'blue',
    roles: [...ROLES_SEDEDE, ...ROLES_ASOC, 'club', 'deportista'],
    anclas: [
      { id: 'tramites-resumen', label: 'Tipos de Apoyo y Alcance' },
      { id: 'tramites-flujo', label: 'Flujo de las 17 Etapas' },
      { id: 'tramites-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'tramites-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: () => ({ label: 'Ir a Trámites', to: '/dashboard/tramites' }),
  },
  {
    id: 'calendario',
    categoria: 'interno',
    titulo: 'Calendario Anual y Ranking',
    badge: 'Eventos',
    descripcion: 'Postulación, oficialización y reacomodo de torneos, y ranking de medallistas.',
    icono: '📅',
    color: 'cyan',
    roles: [...ROLES_SEDEDE, 'coordinador_eventos', ...ROLES_ASOC, 'deportista', 'invitado'],
    anclas: [
      { id: 'calendario-resumen', label: 'Calendario Oficial y Ranking' },
      { id: 'calendario-flujo', label: 'Estados del Evento' },
      { id: 'calendario-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'calendario-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: () => ({ label: 'Ir al Calendario Anual', to: '/dashboard/calendario-anual' }),
  },
  {
    id: 'escenarios',
    categoria: 'interno',
    titulo: 'Escenarios e Infraestructura',
    badge: 'Recintos',
    descripcion: 'Catálogo de recintos deportivos, disciplinas, turnos y matriz de tarifas homologadas.',
    icono: '🏟️',
    color: 'teal',
    roles: [...ROLES_SEDEDE, 'coordinador_eventos', ...ROLES_ASOC, 'entrenador', 'invitado'],
    anclas: [
      { id: 'escenarios-resumen', label: 'Catálogo de Recintos' },
      { id: 'escenarios-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'escenarios-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: () => ({ label: 'Ir a Escenarios', to: '/dashboard/escenarios' }),
  },
  {
    id: 'mancomunidades',
    categoria: 'interno',
    titulo: 'Mancomunidades Rurales',
    badge: 'Rural',
    descripcion: 'Expediente legal de 5 documentos, solicitudes de apoyo, municipios y recursos.',
    icono: '🌄',
    color: 'emerald',
    roles: [...ROLES_SEDEDE, 'comunidades', 'representante_mancomunidad'],
    anclas: [
      { id: 'mancomunidades-resumen', label: 'Alcance Comunitario' },
      { id: 'mancomunidades-flujo', label: 'Expediente Legal y Estados' },
      { id: 'mancomunidades-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'mancomunidades-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: () => ({ label: 'Ir a Mancomunidades', to: '/dashboard/comunidades' }),
  },
  {
    id: 'escuelas',
    categoria: 'interno',
    titulo: 'Escuelas Deportivas',
    badge: 'Formación',
    descripcion: 'Grupos, cupos, horarios, inscripción con tutor para menores y retiros.',
    icono: '⚽',
    color: 'orange',
    roles: [...ROLES_SEDEDE, 'entrenador', ...ROLES_ASOC, 'club'],
    anclas: [
      { id: 'escuelas-resumen', label: 'Resumen de Escuelas' },
      { id: 'escuelas-flujo', label: 'Estados de Inscripción' },
      { id: 'escuelas-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'escuelas-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: () => ({ label: 'Ir a Escuelas Deportivas', to: '/dashboard/formacion/inscripciones' }),
  },
  {
    id: 'poa',
    categoria: 'interno',
    titulo: 'Plan Operativo Anual',
    badge: 'Interno',
    descripcion: 'Formular, aprobar y dar seguimiento al POA con semáforo.',
    icono: '📊',
    color: 'indigo',
    roles: [...ROLES_SEDEDE, 'coordinador_poa', 'encargado_contable'],
    anclas: [
      { id: 'poa-resumen', label: 'Resumen y Estructura' },
      { id: 'poa-flujo', label: 'Flujo y Estados del Plan' },
      { id: 'poa-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'poa-faq', label: 'Preguntas Frecuentes (FAQ)' },
      { id: 'poa-glosario', label: 'Glosario' },
    ],
    accionRapida: () => ({ label: 'Ir al POA', to: '/dashboard/poa/dashboard' }),
  },
  {
    id: 'financiero',
    categoria: 'interno',
    titulo: 'Financiero: Tarifario',
    badge: 'Interno',
    descripcion: 'Liquidaciones, cobro con recibo oficial y exenciones.',
    icono: '💵',
    color: 'sky',
    roles: [...ROLES_SEDEDE, 'coordinador_eventos', 'coordinador_poa', 'encargado_contable'],
    anclas: [
      { id: 'financiero-resumen', label: 'Resumen del Tarifario' },
      { id: 'financiero-flujo', label: 'Flujo de un Ingreso' },
      { id: 'financiero-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'financiero-faq', label: 'Preguntas Frecuentes (FAQ)' },
      { id: 'financiero-glosario', label: 'Glosario' },
    ],
    accionRapida: () => ({ label: 'Ir a Reservas y Recibos', to: '/dashboard/tarifario/reservas' }),
  },
  {
    id: 'inventario',
    categoria: 'interno',
    titulo: 'Inventario y Almacenes',
    badge: 'Almacenes',
    descripcion: 'Almacenes, ítems, lotes, Kardex inmutable y vínculos con escenarios, trámites, calendario y mancomunidades.',
    icono: '📦',
    color: 'slate',
    roles: [...ROLES_SEDEDE, 'encargado_inventarios'],
    anclas: [
      { id: 'inventario-resumen', label: 'Las 6 Vistas de Inventario' },
      { id: 'inventario-flujo', label: 'Flujo y Semáforo de Lotes' },
      { id: 'inventario-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'inventario-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: () => ({ label: 'Ir a Almacenes', to: '/dashboard/inventario/almacenes' }),
  },
  {
    id: 'administracion',
    categoria: 'interno',
    titulo: 'Usuarios, Roles y Seguridad',
    badge: 'Admin',
    descripcion: 'Administración de cuentas, matriz de permisos, contraseñas y panel ejecutivo.',
    icono: '🔐',
    color: 'red',
    roles: ['admin'],
    anclas: [
      { id: 'administracion-resumen', label: 'Gobernanza y Seguridad' },
      { id: 'administracion-flujo', label: 'Política de Cuentas' },
      { id: 'administracion-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'administracion-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: () => ({ label: 'Ir a Usuarios', to: '/dashboard/users' }),
  },

  // ======================== GUÍAS PÚBLICAS DE REFERENCIA ========================
  {
    id: 'registro',
    categoria: 'publico',
    titulo: 'Registro y RUN',
    badge: 'Público',
    descripcion: 'Padrón único, tutela legal de menores y aprobación Club/Asociación.',
    icono: '📝',
    color: 'blue',
    roles: [...ROLES_SEDEDE, ...ROLES_ASOC, 'club', 'deportista', 'invitado'],
    anclas: [
      { id: 'registro-resumen', label: 'Resumen y Padrón RUN' },
      { id: 'registro-flujograma', label: 'Flujograma (2 Fases)' },
      { id: 'registro-pasos', label: 'Instrucciones Paso a Paso' },
      { id: 'registro-menores', label: 'Menores de Edad & Tutor Legal', destacado: true },
      { id: 'registro-faq', label: 'Preguntas Frecuentes (FAQ)' },
    ],
    accionRapida: (rol) =>
      rol ? null : { label: 'Ir al Formulario RUN', to: '/registro' },
  },
  {
    id: 'reservas',
    categoria: 'publico',
    titulo: 'Reserva de Escenarios',
    badge: 'Público',
    descripcion: 'Estadio Patria, coliseos, cálculo nocturno CESSA y boletas.',
    icono: '🎫',
    color: 'emerald',
    roles: [...ROLES_SEDEDE, 'coordinador_eventos', ...ROLES_ASOC, 'club', 'deportista', 'entrenador', 'invitado'],
    anclas: [
      { id: 'reservas-resumen', label: 'Resolución RAG 011/2024' },
      { id: 'reservas-catalogo', label: 'Catálogo de Escenarios' },
      { id: 'reservas-pasos', label: 'Procedimiento de Reserva' },
      { id: 'reservas-simulador', label: 'Simulador de Tarifas en Vivo', destacado: true },
    ],
    accionRapida: () => ({ label: 'Ir al Portal de Reservas', to: '/reservar' }),
  },

  // ======================== SOPORTE TÉCNICO ========================
  {
    id: 'soporte',
    categoria: 'soporte',
    titulo: 'Soporte y Contacto',
    badge: '9 Devs',
    descripcion: 'Estudiantes UPDS Sucre por contribución con teléfonos directos.',
    icono: '🛠️',
    color: 'amber',
    roles: null, // Visible para todos
    anclas: [
      { id: 'soporte-directorio', label: 'Directorio Telefónico y WhatsApp' },
    ],
    accionRapida: () => null,
  },
]

/**
 * Filtra los manuales disponibles según si la vista es pública (/manuales)
 * o interna autenticada (/dashboard/manuales) y el rol del usuario actual.
 */
export function filtrarManuales({ esVistaPublica, rol }) {
  if (esVistaPublica || !rol) {
    return MANUALES_CATALOGO.filter(
      (m) => m.categoria === 'publico' || m.categoria === 'soporte'
    )
  }

  return MANUALES_CATALOGO.filter((m) => {
    if (m.categoria === 'soporte') return true
    return Array.isArray(m.roles) && m.roles.includes(rol)
  })
}

export function obtenerTabPorDefecto({ esVistaPublica, rol, manualesVisibles }) {
  if (esVistaPublica || !rol) return 'registro'
  const preferido = MANUAL_INICIAL_POR_ROL[rol]
  if (preferido && manualesVisibles.some((m) => m.id === preferido)) {
    return preferido
  }
  return manualesVisibles[0]?.id ?? 'soporte'
}
