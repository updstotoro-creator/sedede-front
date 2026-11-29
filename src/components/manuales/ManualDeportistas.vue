<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const isDeportista = computed(() => auth.user?.role?.nombre === 'deportista')

const roles = [
  {
    rol: 'Deportista',
    puede: 'Entra a su Portal del Atleta (/dashboard) para ver su afiliación en 2 fases, actualizar perfil, tutor legal y cuenta SIGEP, y registrar sus logros deportivos.',
  },
  {
    rol: 'Delegado de Club / Entrenador',
    puede: 'Consulta el Padrón General de Deportistas (/dashboard/deportistas), registra atletas vinculados a su ámbito y verifica datos personales.',
  },
  {
    rol: 'Asociación / Funcionario SEDEDE',
    puede: 'Supervisa el Padrón RUN completo, busca por cédula o asociación, edita expedientes deportivos y gestiona activación o inactivación lógica.',
  },
]

const pasos = [
  {
    titulo: 'Revisar el estado de afiliación en 2 fases (Portal del Atleta)',
    pantalla: 'Mi Panel & Perfil (/dashboard)',
    items: [
      'Al ingresar como deportista, la tarjeta superior «Estado de Afiliación Departamental (2 Fases)» indica si tu ficha está pendiente en Club, en revisión de Asociación o con Alta Oficial.',
      'Si tu Club observó la postulación, el recuadro rojo muestra las observaciones registradas para que coordines con tu directiva.',
      'Desde la cabecera morada puedes saltar directo con «+ Nueva Solicitud de Apoyo» a Trámites o revisar «Eventos del Calendario».',
    ],
  },
  {
    titulo: 'Actualizar perfil, tutor legal y cuenta SIGEP',
    pantalla: 'Mi Panel & Perfil → Formulario de Perfil',
    items: [
      'Verifica o actualiza tus datos de contacto (teléfono, dirección) y tu número de cuenta SIGEP para futuros desembolsos de apoyos económicos.',
      'Si eres menor de 18 años, el panel marca el indicador «Atleta Menor de Edad» y exige mantener vigentes el nombre, C.I. y teléfono del tutor legal.',
      'Guarda los cambios para mantener sincronizado tu expediente antes de iniciar un trámite.',
    ],
  },
  {
    titulo: 'Cargar logros y galardones deportivos',
    pantalla: 'Mi Panel & Perfil → Mis Logros Deportivos',
    items: [
      'Registra medallas o títulos indicando el título del logro, torneo o campeonato, tipo de galardón (oro, plata, bronce), gestión (4 dígitos, no futura) y documento de respaldo.',
      'Los logros acreditados alimentan el historial deportivo visible en el Ranking Departamental del Calendario Anual y en la Landing Page.',
    ],
    nota: 'No cargues logros ajenos ni gestiones futuras: la gestión debe corresponder a un año válido de cuatro dígitos.',
  },
  {
    titulo: 'Gestionar el Padrón General de Deportistas (Clubes, Asociaciones y SEDEDE)',
    pantalla: 'Deportistas (/dashboard/deportistas)',
    items: [
      'Usa el buscador por nombre, apellido, C.I. o disciplina y la paginación inferior para localizar atletas registrados.',
      'Pulsa «+ Registrar Atleta» para dar de alta a un deportista completando «1. Identidad y Documentación» y «2. Adscripción Institucional» (Asociación y Club).',
      'Usa «✏️ Editar» para corregir datos personales o de adscripción, y el control de estado para inactivar o reactivar un registro (baja lógica, nunca eliminación física).',
    ],
  },
]

const faq = [
  {
    p: '¿Por qué mi registro aparece como pendiente si ya envié mis datos?',
    r: 'Todo deportista vinculado a un club debe pasar primero por la Fase 1 (visto bueno de su Club Deportivo) y luego por la Fase 2 (alta oficial de su Asociación Departamental).',
  },
  {
    p: '¿Qué hago si mi club observó o rechazó mi solicitud?',
    r: 'Revisa el mensaje de observación en la tarjeta de estado de tu Portal del Atleta y comunícate con la directiva de tu club para regularizar tu afiliación.',
  },
  {
    p: '¿Por qué no existe un botón para eliminar definitivamente un deportista?',
    r: 'Por normativa institucional del SEDEDE, ningún registro federativo ni expediente se elimina físicamente de la base de datos. Solo se aplica baja lógica (desactivar/reactivar) para conservar la trazabilidad.',
  },
  {
    p: '¿Cuándo aparecen mis medallas en el Ranking de Deportistas?',
    r: 'Una vez registrados los galardones con su torneo, gestión válida y respaldo en tu expediente, se contabilizan en los totales del ranking departamental.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="deportistas-resumen" class="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-rose-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Padrón RUN y Portal del Atleta
          </span>
          <h2 class="text-xl font-bold text-rose-950 font-display">
            Guía del Deportista y Administración del Padrón Departamental
          </h2>
          <p class="text-xs text-rose-900 leading-relaxed max-w-3xl">
            Este módulo separa la experiencia personal del atleta autenticado (seguimiento de afiliación, perfil, cuenta SIGEP y logros) de la gestión administrativa del padrón RUN realizada por clubes, asociaciones, entrenadores y personal del SEDEDE.
          </p>
        </div>
        <router-link
          :to="isDeportista ? '/dashboard' : '/dashboard/deportistas'"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>{{ isDeportista ? 'Ir a Mi Panel de Atleta' : 'Ir a Deportistas' }}</span>
          <span>➔</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div v-for="r in roles" :key="r.rol" class="rounded-xl bg-white border border-rose-200 p-3">
          <p class="text-xs font-bold text-rose-950">{{ r.rol }}</p>
          <p class="text-[11px] text-rose-900/90 mt-0.5 leading-relaxed">{{ r.puede }}</p>
        </div>
      </div>
    </div>

    <!-- Flujo -->
    <div id="deportistas-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Ciclo de Afiliación y Habilitación del Atleta</span>
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white text-xs font-bold">1</span>
          <p class="font-bold text-xs text-slate-900">Registro RUN</p>
          <p class="text-[11px] text-slate-600">Alta pública o desde Club/SEDEDE con C.I. único y tutor si es menor.</p>
        </div>
        <div class="rounded-xl border border-violet-200 bg-violet-50/70 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-violet-700 text-white text-xs font-bold">2</span>
          <p class="font-bold text-xs text-violet-950">Fase 1: Club</p>
          <p class="text-[11px] text-violet-900">El delegado del club verifica pertenencia y concede el visto bueno inicial.</p>
        </div>
        <div class="rounded-xl border border-purple-200 bg-purple-50/70 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-purple-700 text-white text-xs font-bold">3</span>
          <p class="font-bold text-xs text-purple-950">Fase 2: Asociación</p>
          <p class="text-[11px] text-purple-900">La Asociación Departamental valida la ficha y otorga el alta federativa.</p>
        </div>
        <div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
          <span class="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-white text-xs font-bold">4</span>
          <p class="font-bold text-xs text-emerald-950">Portal Activo</p>
          <p class="text-[11px] text-emerald-900">Habilitado para postular logros al ranking y solicitar apoyos de 17 etapas.</p>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="deportistas-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-rose-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-rose-50/70 border border-rose-100 p-3 text-xs text-rose-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Preguntas frecuentes -->
    <div id="deportistas-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Deportistas</span>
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
