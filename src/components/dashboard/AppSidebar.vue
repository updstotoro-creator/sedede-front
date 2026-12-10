<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import logo from '../../assets/images/logo-sedede.png'
import logoUpds from '../../assets/images/upds/upds-sucre-color.png'
import { URL_UPDS_SUCRE } from '../../config/institucional'

const auth = useAuthStore()
const router = useRouter()

// Un solo clic: limpia la sesión y lleva al login. Antes sólo vaciaba el
// usuario y la página seguía en pie con el menú completo de administrador.
async function cerrarSesion() {
  await auth.logout()
  router.replace({ name: 'login' })
}

const groups = computed(() => {
  // Sin sesión no hay menú: el de administrador era el valor por defecto.
  if (!auth.user) return []

  const role = auth.user?.role?.nombre
  // 1. Rol Comunidades / Representante Mancomunidad: Exclusivo su módulo
  if (role === 'comunidades' || role === 'representante_mancomunidad') {
    return [
      {
        id: 'gestion-comunidades',
        standalone: true,
        links: [
          { to: '/dashboard/comunidades', label: 'Mi Registro & Solicitudes de Apoyo', exact: true },
        ]
      }
    ]
  }

  // 2. Rol Deportista: Panel personal, trámites y calendario
  if (role === 'deportista') {
    return [
      {
        id: 'resumen-deportista',
        standalone: true,
        links: [
          { to: '/dashboard', label: 'Mi Panel & Perfil', exact: true },
        ]
      },
      {
        id: 'tramites-deportista',
        links: [
          { to: '/dashboard/tramites', label: 'Mis Solicitudes y Apoyos' },
          { to: '/dashboard/calendario-anual', label: 'Eventos del Calendario' },
          // Portal público de reservas: no hace falta cerrar sesión para usarlo.
          { to: '/reservar', label: 'Reservar Escenario' },
        ]
      },
    ]
  }

  // 3. Rol Encargado de Inventarios / Almacenes: Solo Inventario
  if (role === 'encargado_inventarios') {
    return [
      {
        id: 'resumen',
        standalone: true,
        links: [
          { to: '/dashboard', label: 'Resumen Operativo', exact: true },
        ]
      },
      {
        id: 'inventario-almacenes',
        links: [
          { to: '/dashboard/inventario/almacenes', label: 'Almacenes' },
          { to: '/dashboard/inventario/tipos-item', label: 'Familias de Ítems' },
          { to: '/dashboard/inventario/items', label: 'Catálogo de Ítems' },
          { to: '/dashboard/inventario/existencias', label: 'Existencias' },
          { to: '/dashboard/inventario/lotes', label: 'Lotes de Inventario' },
          { to: '/dashboard/inventario/movimientos', label: 'Movimientos (Kardex)' },
        ]
      },
    ]
  }

  // 4. Rol Coordinador POA / Encargado Contable: Solo POA y Tarifario
  if (role === 'coordinador_poa' || role === 'encargado_contable') {
    return [
      {
        id: 'resumen',
        standalone: true,
        links: [
          { to: '/dashboard', label: 'Resumen Financiero', exact: true },
        ]
      },
      {
        id: 'poa-gestion',
        links: [
          { to: '/dashboard/poa/dashboard', label: 'Dashboard POA' },
          { to: '/dashboard/poa/planes', label: 'Planes POA' },
          { to: '/dashboard/poa', label: 'Estructura POA' },
          { to: '/dashboard/poa/seguimiento', label: 'Seguimiento POA' },
          { to: '/dashboard/poa/techos', label: 'Techos Presupuestarios' },
          { to: '/dashboard/poa/bitacora', label: 'Bitácora POA' },
        ]
      },
      {
        id: 'escenarios-tarifario',
        links: [
          { to: '/dashboard/tarifario/calendario', label: 'Calendario' },
          { to: '/dashboard/tarifario/reservas', label: 'Reservas' },
          { to: '/dashboard/tarifario/tarifas', label: 'Tarifas' },
          { to: '/dashboard/buses', label: 'Buses y Combustible' },
        ]
      },
    ]
  }

  // 5. Rol Coordinador de Eventos / Infraestructura: Escenarios, Tarifario y Calendario
  if (role === 'coordinador_eventos') {
    return [
      {
        id: 'resumen',
        standalone: true,
        links: [
          { to: '/dashboard', label: 'Resumen Escenarios', exact: true },
        ]
      },
      {
        id: 'escenarios-tarifario',
        links: [
          { to: '/dashboard/escenarios', label: 'Escenarios' },
          { to: '/dashboard/tarifario/calendario', label: 'Calendario' },
          { to: '/dashboard/tarifario/reservas', label: 'Reservas' },
          { to: '/dashboard/tarifario/tarifas', label: 'Tarifas' },
          { to: '/dashboard/calendario-anual', label: 'Calendario Anual' },
          { to: '/dashboard/buses', label: 'Buses y Viajes' },
        ]
      },
    ]
  }

  // 6. Rol Asociaciones Deportivas: Agrupación (Asociación -> Clubes -> Deportistas), Aprobación, Trámites y Solicitudes, Calendario
  if (role === 'asociacion' || role === 'coordinador_asociacion') {
    const asocHome = auth.user?.asociacion_id
      ? `/dashboard/asociaciones/${auth.user.asociacion_id}`
      : '/dashboard/aprobacion-deportistas'
    return [
      {
        id: 'resumen',
        standalone: true,
        links: [
          { to: asocHome, label: 'Mi Asociación y Clubes', exact: true },
        ]
      },
      {
        id: 'asociaciones-calendario',
        links: [
          { to: '/dashboard/aprobacion-deportistas', label: 'Aprobación de Deportistas' },
          { to: '/dashboard/clubes', label: 'Clubes Afiliados' },
          { to: '/dashboard/deportistas', label: 'Deportistas' },
          { to: '/dashboard/calendario-anual', label: 'Calendario Anual' },
        ]
      },
      {
        id: 'deportistas-tramites',
        links: [
          { to: '/dashboard/tramites', label: 'Trámites y Solicitudes' },
          { to: '/dashboard/escenarios', label: 'Consulta de Escenarios' },
        ]
      },
    ]
  }

  // 7. Rol Club Deportivo: Mi Club, Aceptación de Deportistas, Documentación Legal, Seguimiento de Trámites
  if (role === 'club') {
    return [
      {
        id: 'resumen',
        standalone: true,
        links: [
          { to: '/dashboard/mi-club', label: 'Mi Club & Afiliaciones', exact: true },
        ]
      },
      {
        id: 'club-gestion',
        links: [
          { to: '/dashboard/mi-club', label: 'Personería & Documentos' },
          { to: '/dashboard/deportistas', label: 'Mis Deportistas' },
          { to: '/dashboard/tramites', label: 'Seguimiento de Trámites' },
        ]
      },
    ]
  }

  // 8. Rol Entrenador / Escuelas: Escuelas Deportivas y Escenarios
  if (role === 'entrenador') {
    return [
      {
        id: 'resumen',
        standalone: true,
        links: [
          { to: '/dashboard', label: 'Panel Técnico', exact: true },
        ]
      },
      {
        id: 'formacion-escuelas',
        links: [
          { to: '/dashboard/formacion/inscripciones', label: 'Escuelas Deportivas' },
          { to: '/dashboard/escenarios', label: 'Disponibilidad de Escenarios' },
        ]
      },
    ]
  }

  // 8b. Rol Chofer SEDEDE: Solo Módulo de Buses, Bitácoras, Gastos y Mantenimientos
  if (role === 'chofer') {
    return [
      {
        id: 'buses-chofer',
        standalone: true,
        links: [
          { to: '/dashboard/buses', label: 'Mis Viajes y Buses', exact: true },
        ]
      },
    ]
  }

  // 9. Rol SEDEDE / Personal Administrativo: Todos los módulos operativos (sin Gestión de Usuarios ni Roles)
  if (role === 'sedede' || role === 'personal_sedede') {
    return [
      {
        id: 'resumen',
        standalone: true,
        links: [
          { to: '/dashboard', label: 'Resumen Ejecutivo', exact: true },
        ]
      },
      {
        id: 'asociaciones-calendario',
        links: [
          { to: '/dashboard/asociaciones', label: 'Asociaciones' },
          { to: '/dashboard/clubes', label: 'Clubes' },
          { to: '/dashboard/calendario-anual', label: 'Calendario Anual' },
        ]
      },
      {
        id: 'deportistas-tramites',
        links: [
          { to: '/dashboard/deportistas', label: 'Deportistas' },
          { to: '/dashboard/aprobacion-deportistas', label: 'Aprobación de Atletas' },
          { to: '/dashboard/tramites', label: 'Trámites' },
        ]
      },
      {
        id: 'mancomunidades-rural',
        links: [
          { to: '/dashboard/comunidades', label: 'Mancomunidades Rurales' },
        ]
      },
      {
        id: 'escenarios-tarifario',
        links: [
          { to: '/dashboard/escenarios', label: 'Escenarios' },
          { to: '/dashboard/tarifario/calendario', label: 'Calendario' },
          { to: '/dashboard/tarifario/reservas', label: 'Reservas' },
          { to: '/dashboard/tarifario/tarifas', label: 'Tarifas' },
        ]
      },
      {
        id: 'formacion-escuelas',
        links: [
          { to: '/dashboard/formacion/inscripciones', label: 'Escuelas Deportivas' },
          { to: '/dashboard/buses', label: 'Buses y Transporte' },
        ]
      },
      {
        id: 'poa-gestion',
        links: [
          { to: '/dashboard/poa/dashboard', label: 'Dashboard POA' },
          { to: '/dashboard/poa/planes', label: 'Planes POA' },
          { to: '/dashboard/poa', label: 'Estructura POA' },
          { to: '/dashboard/poa/seguimiento', label: 'Seguimiento POA' },
          { to: '/dashboard/poa/techos', label: 'Techos Presupuestarios' },
          { to: '/dashboard/poa/bitacora', label: 'Bitácora POA' },
        ]
      },
      {
        id: 'inventario-almacenes',
        links: [
          { to: '/dashboard/inventario/almacenes', label: 'Almacenes' },
          { to: '/dashboard/inventario/tipos-item', label: 'Familias de Ítems' },
          { to: '/dashboard/inventario/items', label: 'Catálogo de Ítems' },
          { to: '/dashboard/inventario/existencias', label: 'Existencias' },
          { to: '/dashboard/inventario/lotes', label: 'Lotes de Inventario' },
          { to: '/dashboard/inventario/movimientos', label: 'Movimientos (Kardex)' },
        ]
      },
    ]
  }

  // 10. Rol Admin / Superusuario: Acceso COMPLETO (incluyendo Usuarios y Roles de Seguridad)
  return [
    {
      id: 'resumen',
      standalone: true,
      links: [
        { to: '/dashboard', label: 'Resumen', exact: true },
      ]
    },
    {
      id: 'gestion-sistema',
      links: [
        { to: '/dashboard/users', label: 'Usuarios' },
        { to: '/dashboard/roles', label: 'Roles' },
      ]
    },
    {
      id: 'asociaciones-calendario',
      links: [
        { to: '/dashboard/asociaciones', label: 'Asociaciones' },
        { to: '/dashboard/clubes', label: 'Clubes' },
        { to: '/dashboard/calendario-anual', label: 'Calendario Anual' },
      ]
    },
    {
      id: 'deportistas-tramites',
      links: [
        { to: '/dashboard/deportistas', label: 'Deportistas' },
        { to: '/dashboard/aprobacion-deportistas', label: 'Aprobación de Atletas' },
        { to: '/dashboard/tramites', label: 'Trámites' },
      ]
    },
    {
      id: 'mancomunidades-rural',
      links: [
        { to: '/dashboard/comunidades', label: 'Mancomunidades Rurales' },
      ]
    },
    {
      id: 'escenarios-tarifario',
      links: [
        { to: '/dashboard/escenarios', label: 'Escenarios' },
        { to: '/dashboard/tarifario/calendario', label: 'Calendario' },
        { to: '/dashboard/tarifario/reservas', label: 'Reservas' },
        { to: '/dashboard/tarifario/tarifas', label: 'Tarifas' },
      ]
    },
    {
      id: 'formacion-escuelas',
      links: [
        { to: '/dashboard/formacion/inscripciones', label: 'Escuelas Deportivas' },
        { to: '/dashboard/buses', label: 'Buses y Transporte' },
      ]
    },
    {
      id: 'poa-gestion',
      links: [
        { to: '/dashboard/poa/dashboard', label: 'Dashboard POA' },
        { to: '/dashboard/poa/planes', label: 'Planes POA' },
        { to: '/dashboard/poa', label: 'Estructura POA' },
        { to: '/dashboard/poa/techos', label: 'Techos Presupuestarios' },
        { to: '/dashboard/poa/bitacora', label: 'Bitácora POA' },
      ]
    },
    {
      id: 'inventario-almacenes',
      links: [
        { to: '/dashboard/inventario/almacenes', label: 'Almacenes' },
        { to: '/dashboard/inventario/tipos-item', label: 'Familias de Ítems' },
        { to: '/dashboard/inventario/items', label: 'Catálogo de Ítems' },
        { to: '/dashboard/inventario/existencias', label: 'Existencias' },
        { to: '/dashboard/inventario/lotes', label: 'Lotes de Inventario' },
        { to: '/dashboard/inventario/movimientos', label: 'Movimientos (Kardex)' },
      ]
    },
  ]
})

function initials(name) {
  if (!name) return '?'
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}
</script>

<template>
  <aside class="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-stone-200 bg-surface shadow-sm z-30">
    <!-- Header del Sidebar con Logo SEDEDE -->
    <div class="shrink-0 flex items-center gap-3 border-b border-slate-100 px-5 py-5">
      <img :src="logo" alt="Logo SEDEDE" class="h-10 w-10 object-contain" />
      <div class="leading-tight">
        <p class="font-display text-sm font-extrabold text-brand-700">SEDEDE</p>
        <p class="text-[11px] font-semibold tracking-wide text-slate-400">PANEL DE GESTIÓN</p>
      </div>
    </div>

    <!-- Navegación Agrupada con Recuadros de Borde Rojo y Bordes Redondeados (Sin Relleno) -->
    <nav class="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-3">
      <div v-for="group in groups" :key="group.id">
        <!-- Item Standalone (Resumen) -->
        <div v-if="group.standalone" class="rounded-xl border border-brand-500 p-1.5 bg-white">
          <router-link
            v-for="link in group.links"
            :key="link.to"
            :to="link.to"
            custom
            v-slot="{ href, navigate, isExactActive }"
          >
            <a
              :href="href"
              class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
              :class="isExactActive ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-700 hover:bg-slate-50 hover:text-brand-700'"
              @click="navigate"
            >
              <span class="h-1.5 w-1.5 rounded-full" :class="isExactActive ? 'bg-brand-600' : 'bg-slate-300'"></span>
              {{ link.label }}
            </a>
          </router-link>
        </div>

        <!-- Grupo Recuadro con Borde Rojo Institucional, Esquinas Redondeadas, Fondo Blanco -->
        <div v-else class="rounded-xl border border-brand-500 p-1.5 space-y-1 bg-white">
          <router-link
            v-for="link in group.links"
            :key="link.to"
            :to="link.to"
            custom
            v-slot="{ href, navigate, isExactActive, isActive }"
          >
            <a
              :href="href"
              class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
              :class="(link.exact ? isExactActive : isActive) ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-700 hover:bg-slate-50 hover:text-brand-700'"
              @click="navigate"
            >
              <span class="h-1.5 w-1.5 rounded-full" :class="(link.exact ? isExactActive : isActive) ? 'bg-brand-600' : 'bg-slate-300'"></span>
              {{ link.label }}
            </a>
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Usuario Autenticado & Cierre de Sesión (Fijo en la base de la barra lateral, debajo del nav) -->
    <div class="shrink-0 border-t border-stone-200/80 px-4 py-4 bg-surface">
      <div class="mb-3 flex items-center gap-3">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-sm">
          {{ initials(auth.user?.name) }}
        </div>
        <div class="min-w-0 leading-tight">
          <p class="truncate text-sm font-semibold text-slate-900">{{ auth.user?.name }}</p>
          <p class="truncate text-xs text-slate-400">{{ auth.user?.role?.nombre ?? auth.user?.email }}</p>
        </div>
      </div>
      <!-- Acceso a Manuales & Ayuda -->
      <router-link
        to="/dashboard/manuales"
        class="mb-2.5 flex items-center justify-center gap-1.5 w-full rounded-lg bg-slate-50 border border-slate-200 py-1.5 text-xs font-bold text-slate-700 hover:bg-brand-50 hover:text-brand-800 hover:border-brand-300 transition-colors"
        title="Manuales de Usuario y Guías del Sistema"
      >
        <span class="flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-white text-[10px] font-extrabold">?</span>
        <span>Manuales & Guías</span>
      </router-link>

      <button
        class="w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
        @click="cerrarSesion"
      >
        Cerrar sesión
      </button>

      <!-- Convenio Académico UPDS -->
      <div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
        <a :href="URL_UPDS_SUCRE" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between w-full group" title="Universidad Privada Domingo Savio — Sede Sucre">
          <img :src="logoUpds" alt="UPDS Sede Sucre" class="h-6 w-auto group-hover:scale-105 transition-transform" />
          <span class="text-[10px] font-semibold text-slate-400 group-hover:text-brand-600 transition-colors">Sede Sucre</span>
        </a>
      </div>
    </div>
  </aside>
</template>
