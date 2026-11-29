<script setup>
const estadosInscripcion = [
  { estado: 'Activa', clase: 'bg-teal-100 text-teal-700', desc: 'Participante cursando normalmente dentro del cupo del grupo.' },
  { estado: 'Suspendida', clase: 'bg-amber-100 text-amber-700', desc: 'Pausa temporal en el grupo formativo.' },
  { estado: 'Finalizada', clase: 'bg-blue-100 text-blue-700', desc: 'Ciclo o gestión de formación concluido satisfactoriamente.' },
  { estado: 'Retirada', clase: 'bg-slate-100 text-slate-600', desc: 'Baja formal del grupo registrando fecha de baja y motivo.' },
]

const pasos = [
  {
    titulo: 'Seleccionar escuela y elegir un grupo formativo',
    pantalla: 'Escuelas Deportivas (/dashboard/formacion/inscripciones)',
    items: [
      'En la barra superior elige la escuela deportiva (pueden ser de tipo SEDEDE, Asociación, Club o Privada).',
      'Revisa las tarjetas de grupo mostrando gestión, rango de edades (mínima y máxima), fecha de inicio, días/horarios con su espacio y la barra de cupo ocupado.',
      'Haz clic sobre un grupo para ver su nómina de inscritos.',
    ],
  },
  {
    titulo: 'Inscribir un participante y validar tutor en menores de edad',
    pantalla: 'Escuelas Deportivas → «+ Inscribir participante»',
    items: [
      'Completa nombre del participante, fecha de nacimiento y número de documento.',
      'El sistema calcula la edad a la fecha de inicio del grupo para verificar el rango etario del grupo.',
      'Si el participante es menor de edad, el modal habilita automáticamente los campos obligatorios de nombre y teléfono del tutor.',
    ],
    nota: 'Control de cupo: si el grupo alcanzó el 100 % de su límite, la barra de progreso se marca en rojo y el sistema bloquea nuevas inscripciones.',
  },
  {
    titulo: 'Cambiar estado o registrar retiro con motivo',
    pantalla: 'Tabla de Inscritos → Acciones («Suspender», «Finalizar», «Retirar»)',
    items: [
      'Para participantes en estado «Activa», puedes marcar «Suspender» o «Finalizar» directamente.',
      'Al pulsar «Retirar», se abre el modal de retiro donde es obligatorio indicar la fecha y el motivo de la baja, los cuales quedan visibles debajo de la insignia «Retirada».',
    ],
  },
]

const faq = [
  {
    p: '¿Cuándo exige el formulario los datos del tutor?',
    r: 'Automáticamente en cuanto ingresas una fecha de nacimiento correspondiente a un menor de edad.',
  },
  {
    p: '¿Se borra un inscrito cuando deja de asistir a la escuela?',
    r: 'No. Se utiliza la acción «Retirar» registrando fecha y motivo para conservar el historial de matrícula y liberar o auditar el registro.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="escuelas-resumen" class="rounded-2xl border border-orange-200 bg-orange-50/70 p-6 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-orange-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Formación Deportiva
          </span>
          <h2 class="text-xl font-bold text-orange-950 font-display">
            Guía de Escuelas Deportivas e Inscripciones
          </h2>
          <p class="text-xs text-orange-900 leading-relaxed max-w-3xl">
            Administra grupos de formación deportiva por edades y horarios, controla cupos máximos, valida automáticamente datos de tutor en menores e historializa retiros y finalizaciones.
          </p>
        </div>
        <router-link
          to="/dashboard/formacion/inscripciones"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-700 hover:bg-orange-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>Ir a Escuelas Deportivas</span>
          <span>➔</span>
        </router-link>
      </div>
    </div>

    <!-- Estados -->
    <div id="escuelas-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Estados de Inscripción en Grupos Formativos</span>
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="e in estadosInscripcion" :key="e.estado" class="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
          <span class="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold" :class="e.clase">{{ e.estado }}</span>
          <p class="text-[11px] text-slate-600 leading-relaxed">{{ e.desc }}</p>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="escuelas-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-orange-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-orange-50/70 border border-orange-100 p-3 text-xs text-orange-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="escuelas-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Escuelas</span>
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
