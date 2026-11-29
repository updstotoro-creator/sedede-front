<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const isClub = computed(() => auth.user?.role?.nombre === 'club')

const pestanasMiClub = [
  { nombre: 'Pendientes', para: 'Atletas que eligieron tu club al registrarse y esperan la aprobación inicial (Fase 1).' },
  { nombre: 'Activos', para: 'Padrón de deportistas afiliados al club con estado actualizado frente a la Asociación.' },
  { nombre: 'Documentación', para: 'Expediente de personería jurídica y carga de respaldos digitales (PDF o actas escaneadas).' },
]

const pasos = [
  {
    titulo: 'Aceptar u observar atletas pendientes (Fase 1 en Mi Club)',
    pantalla: 'Mi Club & Afiliaciones → Pestaña «Pendientes» (/dashboard/mi-club)',
    items: [
      'Revisa la alerta superior cuando existan deportistas esperando confirmación de tu club.',
      'Verifica nombre completo, C.I., fecha de nacimiento y, en caso de menores, los datos del tutor legal.',
      'Pulsa aceptar para conceder el Visto Bueno inicial: el atleta pasará automáticamente a Fase 2 para que la Asociación Departamental le otorgue el alta definitiva.',
      'Si la persona no pertenece al club o tiene datos incorrectos, usa «Observar o Rechazar Afiliación» indicando el motivo claro.',
    ],
  },
  {
    titulo: 'Afiliar un nuevo atleta directamente desde el club',
    pantalla: 'Mi Club & Afiliaciones → «Afiliar Nuevo Atleta»',
    items: [
      'Los delegados de club pueden registrar atletas directamente desde su portal sin salir del sistema.',
      'La Asociación Departamental y el Club quedan pre-acotados automáticamente al club del delegado autenticado.',
      'Si el atleta es menor de 18 años, completa obligatoriamente nombre, C.I. y teléfono del tutor.',
    ],
  },
  {
    titulo: 'Subir expediente legal y Personería Jurídica del Club',
    pantalla: 'Mi Club & Afiliaciones → Pestaña «Personería & Documentos»',
    items: [
      'Carga los documentos de respaldo digital (estatutos, acta de directorio, resolución de personería jurídica en formato PDF o imagen escaneada).',
      'Mantén actualizada la fecha de elección de directiva para evitar observaciones en trámites y convocatorias oficiales.',
    ],
    nota: 'La revisión y aprobación formal de la personería jurídica corresponde al personal técnico del SEDEDE antes de habilitar plenamente al club en convocatorias oficiales.',
  },
  {
    titulo: 'Supervisión, revisión documental y CRUD de Clubes (Asociaciones y SEDEDE)',
    pantalla: 'Clubes (/dashboard/clubes)',
    items: [
      'Filtra clubes por nombre, sigla o Asociación Departamental.',
      'Pulsa «+ Nuevo Club» para crear un club y su usuario oficial de acceso. Si no ingresas contraseña manual, el sistema genera una aleatoria segura y la muestra una sola vez en un aviso para que se la entregues al delegado.',
      'Usa la columna compacta de Opciones CRUD para «Ver», «Editar», «Desactivar/Activar» (baja lógica sin borrado físico) o abrir el expediente digital antes de dictaminar la «Personería».',
    ],
  },
]

const faq = [
  {
    p: '¿Qué ocurre cuando un club aprueba a un deportista en Fase 1?',
    r: 'El deportista deja de estar pendiente en el club y pasa a la bandeja de Fase 2 (Aprobación de Deportistas) de su Asociación Departamental correspondiente.',
  },
  {
    p: '¿Por qué la contraseña inicial generada solo se muestra una vez al crear el club?',
    r: 'Por seguridad, las contraseñas se almacenan cifradas en el servidor y nunca vuelven a exponerse en texto plano. Debes copiar y entregar esa contraseña al delegado en el momento del alta.',
  },
  {
    p: '¿Se pueden revisar los respaldos digitales del club antes de aprobar su personería jurídica?',
    r: 'Sí. En la vista de Clubes (/dashboard/clubes), utiliza la opción para revisar el Expediente Legal y los documentos digitales cargados antes de emitir el dictamen de personería.',
  },
  {
    p: '¿Qué implica desactivar un club desde las opciones CRUD?',
    r: 'Aplica una baja lógica: el club queda inactivo para nuevas afiliaciones sin perder sus registros históricos ni sus deportistas vinculados, y puede reactivarse cuando regularice su situación.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="clubes-resumen" class="rounded-2xl border border-violet-200 bg-violet-50/70 p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-violet-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Clubes Deportivos · Fase 1
          </span>
          <h2 class="text-xl font-bold text-violet-950 font-display">
            Guía de Gestión de Clubes: Mi Club, Personería y Afiliaciones
          </h2>
          <p class="text-xs text-violet-900 leading-relaxed max-w-3xl">
            Los clubes deportivos actúan como el primer filtro oficial del padrón RUN (Fase 1). Desde «Mi Club», cada delegado administra sus deportistas y expediente legal; desde «Clubes», las Asociaciones y el SEDEDE supervisan, crean cuentas y dictaminan personerías.
          </p>
        </div>
        <router-link
          :to="isClub ? '/dashboard/mi-club' : '/dashboard/clubes'"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>{{ isClub ? 'Ir a Mi Club' : 'Ir a Clubes' }}</span>
          <span>➔</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div v-for="p in pestanasMiClub" :key="p.nombre" class="rounded-xl bg-white border border-violet-200 p-3">
          <p class="text-xs font-bold text-violet-950">Pestaña {{ p.nombre }}</p>
          <p class="text-[11px] text-violet-900/90 mt-0.5 leading-relaxed">{{ p.para }}</p>
        </div>
      </div>
    </div>

    <!-- Flujo -->
    <div id="clubes-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Flujo Legal y Operativo de un Club Deportivo</span>
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white text-xs font-bold">1</span>
          <p class="font-bold text-xs text-slate-900">Alta y Credenciales</p>
          <p class="text-[11px] text-slate-600">SEDEDE o Asociación registra el club y entrega la contraseña inicial al delegado.</p>
        </div>
        <div class="rounded-xl border border-violet-200 bg-violet-50/70 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-violet-700 text-white text-xs font-bold">2</span>
          <p class="font-bold text-xs text-violet-950">Expediente Digital</p>
          <p class="text-[11px] text-violet-900">El club carga actas, estatutos y respaldos de personería jurídica en Mi Club.</p>
        </div>
        <div class="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-white text-xs font-bold">3</span>
          <p class="font-bold text-xs text-amber-950">Revisión SEDEDE</p>
          <p class="text-[11px] text-amber-900">Personal SEDEDE verifica el expediente digital antes de aprobar la personería.</p>
        </div>
        <div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-white text-xs font-bold">4</span>
          <p class="font-bold text-xs text-emerald-950">Validación Fase 1</p>
          <p class="text-[11px] text-emerald-900">El club acepta o rechaza postulaciones de atletas y gestiona trámites.</p>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="clubes-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-violet-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-violet-50/70 border border-violet-100 p-3 text-xs text-violet-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="clubes-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Clubes</span>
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
