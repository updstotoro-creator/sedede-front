<script setup>
const requisitosClave = [
  'Mínimo 8 caracteres de longitud.',
  'Al menos una letra mayúscula y una minúscula.',
  'Al menos un número.',
  'Al menos un símbolo o carácter especial.',
]

const pasos = [
  {
    titulo: 'Administrar cuentas de usuarios y asignaciones de rol',
    pantalla: 'Usuarios (/dashboard/users)',
    items: [
      'Pulsa «+ Nuevo usuario» para crear una cuenta institucional indicando nombre, correo único, contraseña conforme a la política de seguridad y rol asignado.',
      'Usa «✏️ Editar» para modificar nombre, correo o cambiar el rol operativo de un funcionario.',
      'Activa o desactiva cuentas mediante baja lógica (nunca se eliminan usuarios físicamente para preservar la autoría de trámites, POA y movimientos).',
    ],
  },
  {
    titulo: 'Definir Roles y Permisos granulares del sistema',
    pantalla: 'Roles (/dashboard/roles)',
    items: [
      'Pulsa «+ Nuevo Rol» o «Editar» para ajustar la descripción y el conjunto de permisos asignados a cada perfil.',
      'El sistema diferencia estrictamente entre administración (`admin`), personal operativo SEDEDE (`sedede`, `personal_sedede`), especialistas (`coordinador_poa`, `encargado_contable`, `encargado_inventarios`, `coordinador_eventos`, `entrenador`) y entidades externas (`asociacion`, `club`, `deportista`, `representante_mancomunidad`).',
      'Usa la activación/inactivación para habilitar o retirar vigencia de un rol sin afectar los registros históricos.',
    ],
  },
  {
    titulo: 'Supervisar el Resumen Ejecutivo y Alertas institucionales',
    pantalla: 'Resumen (/dashboard)',
    items: [
      'Utiliza los filtros de fecha («Hoy», «Este mes», «Este año», «Todo» o rango personalizado) para evaluar métricas de recaudación, trámites y actividades.',
      'Gestiona el interruptor de alertas ejecutivas para mostrar u ocultar notificaciones urgentes, advertencias e informativas de reservas y aportes.',
    ],
  },
]

const faq = [
  {
    p: '¿Por qué el personal SEDEDE no ve Usuarios ni Roles en su menú lateral?',
    r: 'Para mantener la separación de privilegios: el personal del SEDEDE opera todos los módulos sustantivos del sistema, mientras que la creación de cuentas administrativas y edición de permisos queda reservada al rol Administrador.',
  },
  {
    p: '¿Qué pasa si desactivo un usuario que ya registró trámites o planes POA?',
    r: 'La cuenta pierde acceso de inicio de sesión inmediatamente, pero su nombre y vínculo histórico permanecen intactos en bitácoras, recibos y expedientes.',
  },
]
</script>

<template>
  <section class="space-y-8">
    <!-- Resumen -->
    <div id="administracion-resumen" class="rounded-2xl border border-red-200 bg-red-50/70 p-6 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-block rounded-md bg-red-700 text-white px-2.5 py-0.5 text-xs font-bold uppercase">
            Exclusivo Administrador
          </span>
          <h2 class="text-xl font-bold text-red-950 font-display">
            Guía de Administración: Usuarios, Roles y Seguridad
          </h2>
          <p class="text-xs text-red-900 leading-relaxed max-w-3xl">
            Panel de gobernanza reservado al Administrador del Sistema para crear cuentas institucionales, asignar permisos por rol, hacer cumplir la política de contraseñas seguras y monitorear el tablero ejecutivo.
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <router-link
            to="/dashboard/users"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 hover:bg-red-800 text-white px-4 py-2.5 text-xs font-bold transition shadow-sm"
          >
            <span>Ir a Usuarios</span>
            <span>➔</span>
          </router-link>
          <router-link
            to="/dashboard/roles"
            class="inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-white hover:bg-red-50 text-red-900 px-4 py-2.5 text-xs font-bold transition shadow-xs"
          >
            <span>Ir a Roles</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Política de Contraseñas -->
    <div id="administracion-flujo" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>🔄</span>
        <span>Política Única de Contraseñas Seguras</span>
      </h3>
      <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <li v-for="req in requisitosClave" :key="req" class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-medium text-slate-700 flex items-center gap-2">
          <span class="text-emerald-600 font-bold">✓</span>
          <span>{{ req }}</span>
        </li>
      </ul>
    </div>

    <!-- Pasos -->
    <div id="administracion-pasos" class="space-y-6">
      <h3 class="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
        <span>📋</span>
        <span>Instrucciones paso a paso</span>
      </h3>

      <div v-for="(paso, i) in pasos" :key="paso.titulo" class="rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-start gap-4">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white font-extrabold text-sm shadow-xs">
            {{ i + 1 }}
          </div>
          <div class="space-y-2 flex-1 min-w-0">
            <h4 class="text-sm font-bold text-slate-900">{{ paso.titulo }}</h4>
            <p class="text-[11px] font-semibold text-red-700">{{ paso.pantalla }}</p>
            <ul class="list-disc list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
              <li v-for="item in paso.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ -->
    <div id="administracion-faq" class="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <h3 class="font-display text-base font-bold text-slate-900 flex items-center gap-2">
        <span>❓</span>
        <span>Preguntas frecuentes sobre Administración</span>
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
