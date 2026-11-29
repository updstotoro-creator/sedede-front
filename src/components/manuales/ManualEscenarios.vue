<script setup>
const roles = [
  {
    rol: 'Coordinador de Eventos / SEDEDE / Admin',
    puede: 'Registra nuevos escenarios, edita parámetros técnicos y horarios, administra la Matriz Oficial de Tarifas RAG 011/2024 y activa o desactiva recintos.',
  },
  {
    rol: 'Asociación / Entrenador / Invitado',
    puede: 'Consulta en modo lectura la lista de recintos departamentales, sus espacios disponibles, disciplinas admitidas, horarios y tarifas referenciales.',
  },
]

const pestanasModal = [
  { paso: '1. Datos Generales', desc: 'Nombre del escenario, espacio específico, dirección, estado operativo y tarifas base de respaldo.' },
  { paso: '2. Disciplinas', desc: 'Selección de las disciplinas deportivas permitidas en ese ambiente (coherencia técnica para reservas).' },
  { paso: '3. Horarios & Mantenimiento', desc: 'Franjas habilitadas, turnos diurno/nocturno y ventanas de mantenimiento.' },
  { paso: '4. Cánones & Tarifario', desc: 'Matriz Oficial de Tarifas Homologadas (RAG CH/N.º 011/2024) por concepto, tipo de usuario y turno.' },
]

const pasos = [
  {
    titulo: 'Consultar recintos, espacios y tarifas vigentes',
    pantalla: 'Escenarios Deportivos (/dashboard/escenarios)',
    items: [
      'Cada tarjeta muestra el nombre del escenario y su espacio específico, las tarifas configuradas en su matriz (o las tarifas base Día/Noche como respaldo) y su estado.',
      'Si el recinto tiene más de tres tarifas en su matriz, la tarjeta indica cuántas tarifas adicionales existen configuradas.',
    ],
  },
  {
    titulo: 'Registrar o editar parámetros de un escenario deportivo',
    pantalla: 'Escenarios → «+ Registrar Nuevo Escenario» o «✏️ Editar Parámetros y Tarifas»',
    items: [
      'Avanza por las 4 pestañas de configuración del formulario: 1. Datos Generales, 2. Disciplinas, 3. Horarios & Mantenimiento y 4. Cánones & Tarifario.',
      'Define qué disciplinas son válidas para ese recinto: el portal público de reservas verifica la coherencia entre la disciplina solicitada y el escenario.',
    ],
  },
  {
    titulo: 'Configurar la Matriz Oficial de Tarifas Homologadas (RAG 011/2024)',
    pantalla: 'Modal de Escenario → Pestaña «4. Cánones & Tarifario»',
    items: [
      'Usa «+ Agregar a la Matriz» para añadir filas de tarifa según concepto (entrenamiento, partido oficial, alquiler día/noche), solicitante y monto.',
      'También puedes quitar filas obsoletas antes de guardar los cambios del escenario.',
    ],
    nota: 'Cualquier escenario nuevo o editado impacta de forma inmediata en el Cotizador del Tarifario y en el Portal Público de Reservas (/reservar).',
  },
  {
    titulo: 'Activar o desactivar un escenario sin borrar su historial',
    pantalla: 'Escenarios → Control de Estado de la Tarjeta',
    items: [
      'Usa el interruptor de activación/desactivación para poner un escenario temporalmente fuera de servicio (por mantenimiento o refacción).',
      'Al desactivarse mediante baja lógica, se conserva todo el historial de reservas y liquidaciones emitidas en el recinto.',
    ],
  },
]

const faq = [
  {
    p: '¿Cuál es la diferencia entre el módulo de Escenarios y el Tarifario?',
    r: 'Escenarios administra el catálogo físico de recintos, disciplinas habilitadas, horarios y sus matrices tarifarias; el Tarifario utiliza esa configuración para emitir reservas, cotizaciones, liquidaciones y recibos de cobro.',
  },
  {
    p: '¿Por qué es obligatorio marcar las disciplinas admitidas de cada escenario?',
    r: 'Porque el sistema valida que las solicitudes de reserva pública correspondan a una disciplina compatible con el recinto seleccionado.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="escenarios-resumen" class="rounded-2xl border border-teal-200 bg-teal-50/70 p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-teal-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Infraestructura Deportiva
          </span>
          <h2 class="text-xl font-bold text-teal-950 font-display">
            Guía de Escenarios Deportivos y Matriz de Cánones
          </h2>
          <p class="text-xs text-teal-900 leading-relaxed max-w-3xl">
            Administra los recintos y ambientes del departamento (Estadio Patria, coliseos, polideportivos y complejos), sus disciplinas permitidas, horarios de atención y tarifas homologadas conforme a la RAG CH/N.º 011/2024.
          </p>
        </div>
        <router-link
          to="/dashboard/escenarios"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>Ir a Escenarios</span>
          <span>➔</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div v-for="r in roles" :key="r.rol" class="rounded-xl bg-white border border-teal-200 p-3">
          <p class="text-xs font-bold text-teal-950">{{ r.rol }}</p>
          <p class="text-[11px] text-teal-900/90 mt-0.5 leading-relaxed">{{ r.puede }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="t in pestanasModal" :key="t.paso" class="rounded-xl bg-white border border-teal-200/80 p-3">
          <p class="text-xs font-bold text-teal-950">{{ t.paso }}</p>
          <p class="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{{ t.desc }}</p>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="escenarios-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-teal-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-teal-50/70 border border-teal-100 p-3 text-xs text-teal-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="escenarios-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Escenarios</span>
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
