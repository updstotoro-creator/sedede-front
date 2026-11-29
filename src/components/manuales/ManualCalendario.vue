<script setup>
const estados = [
  { estado: 'Postulado', clase: 'bg-sky-100 text-sky-800', desc: 'Evento propuesto por una Asociación Departamental, pendiente de revisión por el SEDEDE.' },
  { estado: 'Oficializado', clase: 'bg-emerald-100 text-emerald-800', desc: 'Aprobado en el Calendario Oficial. Bloquea reservas particulares en esa fecha y escenario.' },
  { estado: 'Reacomodado', clase: 'bg-amber-100 text-amber-900', desc: 'Ajustado en fecha o escenario deportivo por coordinación técnica ante cruces de agenda.' },
  { estado: 'Observado', clase: 'bg-rose-100 text-rose-800', desc: 'Devuelto a la asociación postulante con observaciones para corrección.' },
]

const pasos = [
  {
    titulo: 'Alternar entre Vista Calendario, Vista Lista y Ranking de Deportistas',
    pantalla: 'Calendario Deportivo Anual (/dashboard/calendario-anual)',
    items: [
      'Usa «Vista Calendario» para navegar por mes («‹ Anterior», «Hoy», «Siguiente ›») viendo los eventos sobre cada día del mes.',
      'Cambia a «Vista Lista» para filtrar por texto o estado y revisar fichas rápidas de cada campeonato.',
      'En el mismo módulo se encuentra la pestaña de «Ranking de Deportistas» (Ranking Absoluto / Élite y Ranking Departamental con total de galardones).',
    ],
  },
  {
    titulo: 'Postular un evento anual (Asociaciones) o programarlo directamente (SEDEDE / Eventos)',
    pantalla: 'Calendario Anual → «+ Evento»',
    items: [
      'Las Asociaciones pulsan «+ Evento» para postular sus campeonatos indicando nombre del evento, fechas de inicio y fin, escenario y categoría; nacen en estado «Postulado».',
      'Mientras el evento no esté «Oficializado» ni «Programado», la asociación postulante puede usar «Editar Solicitud» para ajustar detalles.',
      'El Coordinador de Eventos y el personal del SEDEDE pueden registrar eventos directamente oficializados.',
    ],
    nota: 'Una vez que un evento pasa a «Oficializado» o «Programado», queda bloqueado para edición por las asociaciones y prioriza la reserva del escenario deportivo.',
  },
  {
    titulo: 'Oficializar, reacomodar fechas/escenarios u observar postulaciones (SEDEDE / Eventos)',
    pantalla: 'Calendario Anual → Detalles del Evento',
    items: [
      'Abre cualquier evento para consultar su ficha completa y acciones administrativas según el estado actual.',
      'Usa «✓ Oficializar y Garantizar Reserva» («Oficializar») para dar vigencia oficial al campeonato.',
      'Si existe superposición de fechas o escenarios, usa «⚙ Reacomodar Escenario / Fechas» («Reacomodar») para asignar una nueva ventana o recinto.',
      'Si falta información o documentación, usa «Observar» para devolver la postulación con el motivo correspondiente.',
    ],
  },
]

const faq = [
  {
    p: '¿Por qué ya no me aparece el botón para editar un campeonato de mi asociación?',
    r: 'Los eventos que ya fueron oficializados por el SEDEDE quedan protegidos contra cambios unilaterales de las asociaciones para garantizar la estabilidad del calendario y las reservas de escenarios.',
  },
  {
    p: '¿Cómo influye el Calendario Oficial en las reservas particulares y en los trámites?',
    r: 'Los eventos oficializados bloquean automáticamente el horario en el portal de reservas (/reservar) evitando colisiones, y nutren el selector de eventos habilitados al solicitar apoyos en Trámites.',
  },
  {
    p: '¿Dónde se consulta el ranking oficial de deportistas dentro del panel?',
    r: 'En la sección «Ranking de Deportistas» de este mismo módulo, donde se muestran los atletas destacados y su conteo de medallas y galardones.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="calendario-resumen" class="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-6 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-cyan-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Programación Oficial y Ranking
          </span>
          <h2 class="text-xl font-bold text-cyan-950 font-display">
            Guía del Calendario Deportivo Anual y Ranking de Medallistas
          </h2>
          <p class="text-xs text-cyan-900 leading-relaxed max-w-3xl">
            Centraliza la agenda anual de torneos departamentales y nacionales. Permite a las asociaciones postular sus competencias, al SEDEDE oficializarlas o reacomodarlas, y a todos los roles consultar el Ranking de Deportistas.
          </p>
        </div>
        <router-link
          to="/dashboard/calendario-anual"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>Ir al Calendario Anual</span>
          <span>➔</span>
        </router-link>
      </div>
    </div>

    <!-- Estados -->
    <div id="calendario-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Estados de un Evento en el Calendario</span>
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div v-for="e in estados" :key="e.estado" class="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-start gap-2.5">
          <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0" :class="e.clase">{{ e.estado }}</span>
          <p class="text-[11px] text-slate-600 leading-relaxed">{{ e.desc }}</p>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="calendario-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-cyan-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-cyan-50/70 border border-cyan-100 p-3 text-xs text-cyan-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="calendario-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Calendario y Ranking</span>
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
