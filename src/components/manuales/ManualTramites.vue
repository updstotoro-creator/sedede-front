<script setup>
const bloquesEtapas = [
  {
    rango: 'Pasos 1 – 4',
    titulo: 'Registro y Revisión Técnica Inicial',
    clase: 'border-blue-200 bg-blue-50/60',
    badge: 'bg-blue-700',
    detalle: '1. Registro Solicitud (Deportista, 15 días antes) → 2. Recepción y Verificación (Ventanilla) → 3. Derivación a Deportes → 4. Revisión Técnica (Comisión Técnica).',
  },
  {
    rango: 'Paso 5',
    titulo: 'Subsanación de Observaciones',
    clase: 'border-amber-200 bg-amber-50/60',
    badge: 'bg-amber-600',
    detalle: 'Si falta un requisito o hay errores, el expediente vuelve al Deportista con plazo de 48 horas para subsanar observaciones.',
  },
  {
    rango: 'Pasos 6 – 10',
    titulo: 'Viabilidad, Legal y Resolución',
    clase: 'border-violet-200 bg-violet-50/60',
    badge: 'bg-violet-700',
    detalle: '6. Informe Viabilidad → 7. Vo.Bo. Dirección → 8. Análisis Jurídico → 9. Dictamen Comisión / Almacén → 10. Resolución Departamental.',
  },
  {
    rango: 'Pasos 11 – 17',
    titulo: 'Presupuesto, SIGEP, Pago y Archivo',
    clase: 'border-emerald-200 bg-emerald-50/60',
    badge: 'bg-emerald-700',
    detalle: '11. Certificación DAF → 12. Orden de Servicio → 13. Devengado → 14. Firma C-31 → 15. Priorización SIGEP → 16. Desembolso/Pago → 17. Archivo & Rendición.',
  },
]

const tiposSolicitud = [
  {
    tipo: 'Apoyo Económico',
    para: 'Pasajes, viáticos e inscripción a campeonatos oficiales.',
  },
  {
    tipo: 'Material Deportivo / Equipamiento',
    para: 'Mochilas, indumentaria y ropa deportiva (exige detalle de ítems, tallas y unidades).',
  },
]

const pasos = [
  {
    titulo: 'Crear una Nueva Solicitud de Apoyo (Paso 1)',
    pantalla: 'Trámites (/dashboard/tramites) → «+ Nueva Solicitud de Apoyo»',
    items: [
      'Selecciona al deportista (si ingresas como atleta ya queda fijado) y elige un evento vigente del Calendario Anual.',
      'Elige el tipo de solicitud: «Apoyo Económico» o «Material Deportivo / Equipamiento».',
      'Ingresa el monto solicitado (o valor estimado) respetando el tope permitido por tipo, dos decimales válidos y mayor a cero.',
      'Si el deportista es menor de edad según su fecha de nacimiento, verifica los datos del tutor legal y adjunta obligatoriamente los documentos requeridos (nota al director, C.I., avales y detalle de material si corresponde).',
    ],
    nota: 'Reglas de control: la solicitud debe presentarse con al menos 15 días de anticipación al evento, no admite eventos vencidos y valida la edad frente a la categoría Sub-N del campeonato.',
  },
  {
    titulo: 'Subsanar observaciones dentro del plazo (Paso 5)',
    pantalla: 'Trámites → Filtro «Observadas / Paso 5»',
    items: [
      'Cuando un trámite es observado, cambia de color ámbar en la lista y muestra el detalle de la observación en su expediente.',
      'El deportista dispone de 48 horas para cargar el requisito corregido y reenviar el trámite a revisión.',
    ],
  },
  {
    titulo: 'Validar requisitos, derivar por bandejas e imprimir formularios (SEDEDE)',
    pantalla: 'Trámites → Barra interactiva de 17 etapas / Bandejas por Rol',
    items: [
      'Haz clic en cualquier etapa del mapa de 17 pasos o selecciona una bandeja para filtrar los expedientes que esperan acción en esa área.',
      'En el expediente del trámite usa «Validar Requisito Digital» para aprobar o rechazar cada archivo cargado.',
      'Ejecuta la derivación a la etapa siguiente registrando observaciones técnicas o legales, imprime el formulario del paso correspondiente y cierra el proceso en Etapa 17 (Archivo & Rendición).',
    ],
  },
]

const faq = [
  {
    p: '¿Por qué no aparece un torneo en el selector de eventos al crear la solicitud?',
    r: 'El formulario solo habilita eventos oficiales vigentes cuyo plazo permita cumplir la ventana reglamentaria (y cuya categoría por edad corresponda al atleta). Los eventos vencidos o marcados con exención no se tramitan.',
  },
  {
    p: '¿Qué diferencia hay entre solicitar Apoyo Económico y Material Deportivo?',
    r: 'Ambos siguen trazabilidad formal, pero «Material Deportivo / Equipamiento» requiere especificar obligatoriamente el detalle del material (mochilas, indumentaria, tallas y unidades) y pasa por Comisión Técnica / Almacén en el Paso 9.',
  },
  {
    p: '¿Los clubes y asociaciones pueden iniciar o revisar trámites?',
    r: 'Sí. Clubes y Asociaciones tienen acceso al módulo para consultar y gestionar los trámites pertenecientes únicamente a los deportistas de su club o asociación.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="tramites-resumen" class="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-blue-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Procedimiento Oficial en 17 Etapas
          </span>
          <h2 class="text-xl font-bold text-blue-950 font-display">
            Guía de Trámites y Solicitudes de Apoyo Deportivo
          </h2>
          <p class="text-xs text-blue-900 leading-relaxed max-w-3xl">
            Gestiona de principio a fin las solicitudes de apoyo económico o material deportivo de los atletas afiliados, con requisitos digitales obligatorios, validación jurídica-presupuestaria y trazabilidad completa hasta el desembolso y archivo.
          </p>
        </div>
        <router-link
          to="/dashboard/tramites"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>Ir a Trámites</span>
          <span>➔</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div v-for="t in tiposSolicitud" :key="t.tipo" class="rounded-xl bg-white border border-blue-200 p-3">
          <p class="text-xs font-bold text-blue-950">{{ t.tipo }}</p>
          <p class="text-[11px] text-blue-900/90 mt-0.5 leading-relaxed">{{ t.para }}</p>
        </div>
      </div>
    </div>

    <!-- Flujo 17 Etapas -->
    <div id="tramites-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Mapa Completo de las 17 Etapas Digitales</span>
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div v-for="b in bloquesEtapas" :key="b.rango" class="rounded-xl border p-4 space-y-1.5" :class="b.clase">
          <span class="inline-block rounded px-2 py-0.5 text-[10px] font-bold text-white" :class="b.badge">{{ b.rango }}</span>
          <h4 class="font-bold text-xs text-slate-900">{{ b.titulo }}</h4>
          <p class="text-[11px] text-slate-700 leading-relaxed">{{ b.detalle }}</p>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="tramites-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-blue-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-blue-50/70 border border-blue-100 p-3 text-xs text-blue-950 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="tramites-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Trámites</span>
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
