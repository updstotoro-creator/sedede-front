<script setup>
const vistas = [
  { nombre: 'Almacenes', ruta: '/dashboard/inventario/almacenes', para: 'Catálogo jerárquico de depósitos y almacenes vinculados a responsables y escenarios deportivos.' },
  { nombre: 'Familias de Ítems', ruta: '/dashboard/inventario/tipos-item', para: 'Clasificación de categorías y subcategorías de equipamiento, insumos y materiales.' },
  { nombre: 'Catálogo de Ítems', ruta: '/dashboard/inventario/items', para: 'Registro maestro de artículos con unidad de medida y stock mínimo.' },
  { nombre: 'Existencias', ruta: '/dashboard/inventario/existencias', para: 'Stock actual consolidado desde movimientos, con exportación CSV y alertas de bajo mínimo.' },
  { nombre: 'Lotes de Inventario', ruta: '/dashboard/inventario/lotes', para: 'Control de número de lote, fechas de fabricación/vencimiento y alertas por caducidad.' },
  { nombre: 'Movimientos (Kardex)', ruta: '/dashboard/inventario/movimientos', para: 'Registro inmutable de Ingresos, Salidas, Transferencias, Ajustes, Bajas y entregas a módulos.' },
]

const semaforoLotes = [
  { estado: 'Vigente', clase: 'bg-green-100 text-green-700 border-green-300', regla: 'Más de 60 días antes de su fecha de vencimiento.' },
  { estado: 'Próximo', clase: 'bg-yellow-100 text-yellow-700 border-yellow-300', regla: 'Entre 31 y 60 días para vencer.' },
  { estado: 'Por vencer', clase: 'bg-orange-100 text-orange-700 border-orange-300', regla: '30 días o menos (incluye vence hoy).' },
  { estado: 'Vencido', clase: 'bg-red-100 text-red-700 border-red-300', regla: 'Fecha de vencimiento ya superada.' },
  { estado: 'Sin vencimiento', clase: 'bg-gray-100 text-gray-600 border-gray-300', regla: 'Ítems no perecederos sin fecha límite.' },
]

const pasos = [
  {
    titulo: 'Estructurar Almacenes y Familias de Ítems',
    pantalla: 'Almacenes (/dashboard/inventario/almacenes) y Familias de Ítems (/dashboard/inventario/tipos-item)',
    items: [
      'Crea almacenes principales o dependientes (jerarquía padre/hijo) donde se resguarda el material deportivo o médico.',
      'Agrupa los artículos en Familias / Tipos de Ítem para mantener ordenado el catálogo.',
    ],
  },
  {
    titulo: 'Registrar y vigilar Lotes con semáforo de vencimiento',
    pantalla: 'Lotes de Inventario (/dashboard/inventario/lotes)',
    items: [
      'Registra un lote especificando ítem, número de lote, stock, fecha de fabricación y fecha de vencimiento (si aplica).',
      'Supervisa el resumen superior («Total», «Por vencer», «Vencidos», «Sin vencimiento») para priorizar entregas de lotes próximos a caducar.',
    ],
  },
  {
    titulo: 'Registrar movimientos en el Kardex inmutable',
    pantalla: 'Movimientos (Kardex) → «Registrar Movimiento»',
    items: [
      'Elige el tipo de operación: Ingreso, Salida, Transferencia entre almacenes, Ajuste o Baja.',
      'Indica ítem, almacén, cantidad, número de documento de respaldo, motivo (obligatorio en bajas) y observaciones.',
      'Filtra el historial por fecha, tipo, almacén o código de documento.',
    ],
    nota: 'El Kardex es un libro inmutable: los movimientos no se editan ni se borran. Si hubo un error de registro, corrígelo asentando un movimiento de «Ajuste».',
  },
  {
    titulo: 'Monitorear Existencias en tiempo real',
    pantalla: 'Existencias (/dashboard/inventario/existencias)',
    items: [
      'Consulta los indicadores superiores: Total Ítems, Con Stock, Sin Stock y Bajo Mínimo.',
      'Revisa el estado de cada fila («OK», «Bajo», «Sin Stock») y filtra por almacén para planificar reposiciones o entregas a mancomunidades y atletas.',
    ],
  },
]

const faq = [
  {
    p: '¿Por qué no puedo eliminar un movimiento equivocado en el Kardex?',
    r: 'Por control contable y auditoría de almacenes, el Kardex es inmutable. Toda corrección debe quedar respaldada con un movimiento de «Ajuste» indicando el motivo.',
  },
  {
    p: '¿Cuándo debo usar «Salida» frente a «Baja»?',
    r: 'Usa «Salida» para entregas operativas a deportistas, clubes, eventos o mancomunidades; usa «Baja» cuando un ítem se da de baja física por deterioro, vencimiento o merma, consignando el motivo obligatorio.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="inventario-resumen" class="rounded-2xl border border-slate-300 bg-slate-100/80 p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-slate-800 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Almacenes y Kardex Inmutable
          </span>
          <h2 class="text-xl font-bold text-slate-950 font-display">
            Guía de Inventario, Lotes y Control de Existencias
          </h2>
          <p class="text-xs text-slate-700 leading-relaxed max-w-3xl">
            Administra los almacenes del SEDEDE, familias de equipamiento, existencias en tiempo real, vencimientos por lote y el Kardex oficial inmutable de entradas, salidas y transferencias.
          </p>
        </div>
        <router-link
          to="/dashboard/inventario/almacenes"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
        >
          <span>Ir a Almacenes</span>
          <span>➔</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <router-link
          v-for="v in vistas"
          :key="v.nombre"
          :to="v.ruta"
          class="rounded-xl bg-white border border-slate-200 p-3 hover:border-slate-400 transition block"
        >
          <p class="text-xs font-bold text-slate-900">{{ v.nombre }}</p>
          <p class="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{{ v.para }}</p>
        </router-link>
      </div>
    </div>

    <!-- Semáforo de Lotes -->
    <div id="inventario-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Semáforo de Alertas en Lotes de Inventario</span>
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <div v-for="s in semaforoLotes" :key="s.estado" class="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center gap-2.5">
          <span class="rounded border px-2 py-0.5 text-[10px] font-bold shrink-0" :class="s.clase">{{ s.estado }}</span>
          <span class="text-[11px] text-slate-600">{{ s.regla }}</span>
        </div>
      </div>
    </div>

    <!-- Pasos -->
    <div id="inventario-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-slate-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
            <p v-if="paso.nota" class="rounded-xl bg-slate-100 border border-slate-200 p-3 text-xs text-slate-800 leading-relaxed">
              {{ paso.nota }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="inventario-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Inventario</span>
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
