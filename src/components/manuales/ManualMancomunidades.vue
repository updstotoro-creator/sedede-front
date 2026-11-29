<script setup>
const documentosExpediente = [
  '1. Convenio de Constitución Intermunicipal',
  '2. Estatutos Orgánicos y Reglamentos',
  '3. Acta de Fundación Comunitaria',
  '4. Número de Identificación Tributaria (NIT / Código)',
  '5. Certificado de Autoridades / Alcaldes',
]

const tiposSolicitud = [
  { nombre: 'Materiales del Inventario', desc: 'Solicitud de ítems disponibles en stock con validación de cantidad máxima disponible.' },
  { nombre: 'Solicitud Escrita de Materiales', desc: 'Pedido formal mediante carta/solicitud escrita cuando se requiere dotación específica.' },
  { nombre: 'Apoyo Económico', desc: 'Requerimiento financiero para organización de actividades deportivas comunitarias.' },
  { nombre: 'Reserva de Escenario Deportivo', desc: 'Solicitud de uso de escenarios departamentales para delegaciones o eventos rurales.' },
]

const pasos = [
  {
    titulo: 'Completar el Expediente Legal con los 5 documentos fijos',
    pantalla: 'Mancomunidades → «Mi Comunidad» o «Expediente Legal» (/dashboard/comunidades)',
    items: [
      'Toda comunidad o mancomunidad debe cargar los 5 tipos fijos de documento requeridos en formato digital.',
      'Mientras existan documentos faltantes o rechazados, el estado legal permanece en revisión y se muestra el checklist de avance.',
      'Al completar y aprobar el expediente, el personal del SEDEDE ejecuta la oficialización cambiando el estado legal a «Vigente».',
    ],
  },
  {
    titulo: 'Registrar solicitudes de apoyo comunitario (4 modalidades)',
    pantalla: 'Mancomunidades → Pestaña «Solicitudes»',
    items: [
      'El representante de la mancomunidad elige entre: Solicitud de Materiales del Inventario, Solicitud Escrita de Materiales, Apoyo Económico o Reserva de Escenario Deportivo.',
      'Cada solicitud puede ser seguida en tiempo real viendo su estado («Pendiente», «En Revisión», «Aprobado», «Entregado» o «Rechazado») o anulada si aún corresponde.',
    ],
    nota: 'Aislamiento estricto: la cuenta representante de mancomunidad únicamente visualiza su propia comunidad, su expediente y sus propias solicitudes.',
  },
  {
    titulo: 'Administración, verificación documental, municipios y recursos (SEDEDE / Admin)',
    pantalla: 'Mancomunidades → Pestañas «Mancomunidades», «Solicitudes», «Recursos», «Municipios»',
    items: [
      'Desde «Mancomunidades», registra nuevas comunidades, asigna o genera usuario de acceso («+ Crear Usuario de Acceso» con visualización única de credenciales iniciales) y suspende o reactiva lógicamente entidades.',
      'Abre «Expediente Legal» de una comunidad para aprobar o rechazar cada uno de los 5 documentos antes de oficializarla.',
      'Desde «Solicitudes», revisa, aprueba, asigna o marca como completadas las solicitudes recibidas; desde «Municipios» afilia o desafilia municipios miembros; y desde «Recursos» cataloga los apoyos comunitarios.',
    ],
  },
]

const faq = [
  {
    p: '¿Por qué un representante de mancomunidad no ve los demás módulos del sistema?',
    r: 'Por política de seguridad y aislamiento por rol, las cuentas comunitarias solo tienen acceso a su módulo de Mancomunidades y a sus Manuales de Ayuda.',
  },
  {
    p: '¿Qué diferencia existe entre «Materiales del Inventario» y «Solicitud Escrita de Materiales»?',
    r: 'La primera selecciona ítems concretos del catálogo con control de stock disponible; la segunda permite redactar un requerimiento formal abierto mediante nota escrita.',
  },
  {
    p: '¿Qué pasa si el SEDEDE rechaza uno de los 5 documentos del expediente?',
    r: 'La comunidad puede volver a cargar el archivo corregido en «Ir a Mi Expediente» para una nueva revisión documental antes de la aprobación final.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="mancomunidades-resumen" class="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-emerald-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Desarrollo Deportivo Rural
          </span>
          <h2 class="text-xl font-bold text-emerald-950 font-display">
            Guía de Mancomunidades y Comunidades Rurales
          </h2>
          <p class="text-xs text-emerald-900 leading-relaxed max-w-3xl">
            Gestiona la acreditación legal de mancomunidades y comunidades rurales de Chuquisaca, sus 5 documentos obligatorios de expediente, municipios miembros y 4 tipos de solicitudes de apoyo ante el SEDEDE.
          </p>
        </div>
        <router-link
          to="/dashboard/comunidades"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>Ir a Mancomunidades</span>
          <span>➔</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="t in tiposSolicitud" :key="t.nombre" class="rounded-xl bg-white border border-emerald-200 p-3">
          <p class="text-xs font-bold text-emerald-950">{{ t.nombre }}</p>
          <p class="text-[11px] text-emerald-900/90 mt-0.5 leading-relaxed">{{ t.desc }}</p>
        </div>
      </div>
    </div>

    <!-- Expediente y Estados -->
    <div id="mancomunidades-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Los 5 Documentos Fijos del Expediente Legal</span>
      </h3>
      <ul class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
        <li v-for="doc in documentosExpediente" :key="doc" class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-semibold text-slate-800">
          {{ doc }}
        </li>
      </ul>
      <p class="text-[11px] text-slate-500">
        Una vez aprobados los requisitos por el SEDEDE, el estado legal pasa a <strong>Vigente</strong>. En caso de suspensión temporal puede reactivarse desde el panel administrativo.
      </p>
    </div>

    <!-- Pasos -->
    <div id="mancomunidades-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-emerald-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3 text-xs text-emerald-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="mancomunidades-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Mancomunidades</span>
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
