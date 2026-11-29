<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const isAsociacionRole = computed(() => ['asociacion', 'coordinador_asociacion'].includes(auth.user?.role?.nombre))

const kpis = [
  { nombre: 'Padrón Total', para: 'Total de deportistas adscritos a los clubes de la asociación.' },
  { nombre: 'Fase 1: En Club', para: 'Atletas aún pendientes de validación inicial en su club.' },
  { nombre: 'Fase 2: Listos', para: 'Aprobados por su club (o independientes) esperando el Visto Bueno de la Asociación.' },
  { nombre: 'Alta Oficial', para: 'Deportistas acreditados que completaron Fase 1 y Fase 2.' },
]

const pasos = [
  {
    titulo: 'Aprobar u observar deportistas en Fase 2',
    pantalla: 'Aprobación de Deportistas (/dashboard/aprobacion-deportistas)',
    items: [
      'Filtra por club o estado («listos_asociacion», «pendiente_club», «aceptados», «rechazados») y usa el buscador.',
      'En los atletas listos para Fase 2, pulsa aprobar para abrir «Dar Visto Bueno Federativo», ajusta las observaciones oficiales y confirma el alta.',
      'Si falta un respaldo o existe inconsistencia, usa «Observar Postulación de Deportista» describiendo el motivo técnico o documental.',
      'Puedes inspeccionar la ficha completa de cualquier atleta antes de decidir.',
    ],
    nota: 'Regla de Federación: si el deportista pertenece a un club, debe ser aprobado primero en Fase 1 por su club antes de que la Asociación pueda darle el alta oficial.',
  },
  {
    titulo: 'Administrar clubes, deportistas y trámites desde el detalle de la Asociación',
    pantalla: 'Detalle de Asociación (/dashboard/asociaciones/:id)',
    items: [
      'Cambia entre las pestañas «Clubes», «Deportistas» y «Trámites» para gestionar todo el ecosistema de la disciplina.',
      'En «Clubes» puedes crear un nuevo club afiliado, editar sus datos o activarlo/desactivarlo lógicamente; al crear sin contraseña se muestra una única vez la contraseña generada.',
      'En «Trámites» puedes abrir el Expediente Digital del Atleta, verificar el checklist de 17 etapas cumplidas, revisar adjuntos e imprimir el checklist.',
    ],
  },
  {
    titulo: 'Administración Departamental de Asociaciones (Exclusivo SEDEDE / Admin)',
    pantalla: 'Asociaciones (/dashboard/asociaciones)',
    items: [
      'Este directorio general solo es accesible para personal del SEDEDE y administradores; los roles de asociación operan acotados a su propia entidad.',
      'Usa «+ Nueva Asociación» para registrar una asociación con su sigla, disciplina y correo oficial (mostrando una única vez su contraseña inicial).',
      'Usa «✓ Aprobar Legal» para certificar la situación legal de la asociación y «🏢 Clubes» para entrar directo a su detalle operativo.',
    ],
  },
]

const faq = [
  {
    p: '¿Por qué el sistema bloquea la aprobación de un atleta si todavía aparece «En Club»?',
    r: 'Para garantizar el orden federativo en dos fases: ningún club puede ser saltado. Primero el delegado del club debe otorgar el visto bueno en Mi Club; recién entonces pasa a Fase 2.',
  },
  {
    p: '¿Una asociación puede ver o editar clubes de otra disciplina?',
    r: 'No. Por aislamiento estricto de datos, el usuario con rol asociación solo visualiza y administra los clubes, deportistas y trámites pertenecientes a su propia asociación.',
  },
  {
    p: '¿Cómo certifico la personería o estado legal de una nueva asociación?',
    r: 'Solo el personal autorizado del SEDEDE o el Administrador puede ejecutar «✓ Aprobar Legal» y administrar el listado global de asociaciones desde /dashboard/asociaciones.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="asociaciones-resumen" class="rounded-2xl border border-purple-200 bg-purple-50/70 p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-purple-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Asociaciones Departamentales · Fase 2
          </span>
          <h2 class="text-xl font-bold text-purple-950 font-display">
            Guía de Asociaciones: Aprobación Federativa, Clubes y Trámites
          </h2>
          <p class="text-xs text-purple-900 leading-relaxed max-w-3xl">
            Las Asociaciones Departamentales otorgan la acreditación federativa definitiva (Fase 2) a los deportistas, administran sus clubes afiliados y dan seguimiento a los trámites de apoyo de su disciplina. El directorio completo de asociaciones es supervisado por el SEDEDE.
          </p>
        </div>
        <router-link
          :to="isAsociacionRole ? '/dashboard/aprobacion-deportistas' : '/dashboard/asociaciones'"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>{{ isAsociacionRole ? 'Ir a Aprobación de Atletas' : 'Ir a Asociaciones' }}</span>
          <span>➔</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="rounded-xl bg-white border border-purple-200 p-3">
          <p class="text-xs font-bold text-purple-950">Rol Asociación / Coordinador</p>
          <p class="text-[11px] text-purple-900/90 mt-0.5 leading-relaxed">
            Ve su «Aprobación de Deportistas», sus «Clubes Afiliados», «Calendario Anual», «Gestión de Trámites» y «Consulta de Escenarios», siempre acotado a su propia asociación.
          </p>
        </div>
        <div class="rounded-xl bg-white border border-purple-200 p-3">
          <p class="text-xs font-bold text-purple-950">Personal SEDEDE / Administrador</p>
          <p class="text-[11px] text-purple-900/90 mt-0.5 leading-relaxed">
            Accede al catálogo global de Asociaciones (`/dashboard/asociaciones`), crea nuevas entidades, ejecuta «✓ Aprobar Legal» e inspecciona cualquier asociación.
          </p>
        </div>
      </div>
    </div>

    <!-- Flujo / KPIs -->
    <div id="asociaciones-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Tablero de Aprobación de Atletas (Fase 2)</span>
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="(k, idx) in kpis" :key="k.nombre" class="rounded-xl border border-purple-200/70 bg-purple-50/40 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-purple-700 text-white text-xs font-bold">{{ idx + 1 }}</span>
          <p class="font-bold text-xs text-purple-950">{{ k.nombre }}</p>
          <p class="text-[11px] text-purple-900/85">{{ k.para }}</p>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="asociaciones-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-purple-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-purple-50/70 border border-purple-100 p-3 text-xs text-purple-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="asociaciones-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Asociaciones</span>
      </h3>
      <div class="space-y-3 text-xs text-slate-700">
        <details v-for="f in faq" :key="f.p" class="group rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <summary class="font-bold text-slate-800 cursor-pointer flex items-center justify-between gap-3">
            <span>{{ f.p }}</span>
            <span class="group-open:rotate-180 transition-transform">▼</span>
          </summary>
          <p class="mt-2 text-slate-600 leading-relaxed">{{ f.r }}</p>
        </details>
      </div>
    </div>
  </section>
</template>
