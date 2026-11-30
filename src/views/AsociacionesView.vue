<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { asociacionService } from '../services/asociacionService'
import PasswordRequisitos from '../components/common/PasswordRequisitos.vue'
import { errorPassword } from '../utils/validaciones'

const router = useRouter()
const asociaciones = ref([])
const status = ref('idle')
const errorMessage = ref('')

const showModal = ref(false)
const editingAsociacion = ref(null)
const formError = ref('')
const saving = ref(false)
const expandedAsocIds = ref([])

function isExpandedAsoc(id) {
  return expandedAsocIds.value.includes(id)
}

function toggleExpandAsoc(id) {
  if (isExpandedAsoc(id)) {
    expandedAsocIds.value = expandedAsocIds.value.filter((x) => x !== id)
  } else {
    expandedAsocIds.value = [...expandedAsocIds.value, id]
  }
}

function totalDeportistasAsoc(asociacion) {
  if (typeof asociacion.deportistas_count === 'number') return asociacion.deportistas_count
  return (asociacion.clubes || []).reduce((acc, c) => acc + (c.deportistas?.length || c.deportistas_count || 0), 0)
}

const form = reactive({
  nombre: '',
  nit: '',
  sigla: '',
  personeria_juridica: '',
  nivel: 'Departamental',
  tipo_disciplina: 'conjunto',
  telefono: '',
  correo: '',
  direccion: '',
  usuario_nombre: '',
  usuario_password: '',
})

function resetForm() {
  form.nombre = ''
  form.nit = ''
  form.sigla = ''
  form.personeria_juridica = ''
  form.nivel = 'Departamental'
  form.tipo_disciplina = 'conjunto'
  form.telefono = ''
  form.correo = ''
  form.direccion = ''
  form.usuario_nombre = ''
  form.usuario_password = ''
  formError.value = ''
}

async function loadAsociaciones() {
  status.value = 'loading'
  errorMessage.value = ''
  try {
    const data = await asociacionService.list()
    asociaciones.value = data
    status.value = 'idle'
  } catch (error) {
    status.value = 'error'
    errorMessage.value = error.response?.data?.error || 'Error al cargar las asociaciones.'
  }
}

function verClubes(asociacion) {
  router.push(`/dashboard/asociaciones/${asociacion.id}`)
}

function openCreateModal() {
  editingAsociacion.value = null
  resetForm()
  showModal.value = true
}

function openEditModal(asociacion) {
  editingAsociacion.value = asociacion
  form.nombre = asociacion.nombre
  form.nit = asociacion.nit
  form.sigla = asociacion.sigla || ''
  form.personeria_juridica = asociacion.personeria_juridica || ''
  form.nivel = asociacion.nivel || 'Departamental'
  form.tipo_disciplina = asociacion.tipo_disciplina || 'conjunto'
  form.telefono = asociacion.telefono || ''
  form.correo = asociacion.correo || asociacion.users?.[0]?.email || ''
  form.direccion = asociacion.direccion || ''
  form.usuario_nombre = asociacion.users?.[0]?.name || ''
  form.usuario_password = ''
  formError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingAsociacion.value = null
}

async function submitForm() {
  formError.value = ''

  // La contraseña es opcional (vacía = se conserva la actual), pero si se escribe debe cumplir la política.
  if (form.usuario_password) {
    const errPassword = errorPassword(form.usuario_password)
    if (errPassword) {
      formError.value = errPassword
      return
    }
  }

  saving.value = true
  try {
    if (editingAsociacion.value) {
      await asociacionService.update(editingAsociacion.value.id, { ...form })
    } else {
      const creada = await asociacionService.create({ ...form })
      if (creada?.id && !isExpandedAsoc(creada.id)) {
        expandedAsocIds.value = [...expandedAsocIds.value, creada.id]
      }
      if (creada?.password_inicial) {
        alert(`Acceso creado para ${creada.correo}.\nContraseña inicial: ${creada.password_inicial}\n\nEntréguela al responsable: no se volverá a mostrar.`)
      }
    }
    closeModal()
    await loadAsociaciones()
  } catch (error) {
    if (error.response?.status === 422) {
      const errors = error.response.data?.errors
      formError.value = errors ? Object.values(errors).flat().join(' ') : 'Revise los campos requeridos.'
    } else {
      formError.value = error.response?.data?.error || 'Error al guardar la asociación.'
    }
  } finally {
    saving.value = false
  }
}

async function aprobarAsociacion(asociacion) {
  if (!confirm(`¿Desea aprobar formalmente la Personería y declarar VIGENTE a la "${asociacion.nombre}"?`)) return
  try {
    await asociacionService.update(asociacion.id, { estado_legal: 'Vigente' })
    await loadAsociaciones()
    alert('Asociación declarada VIGENTE exitosamente.')
  } catch (error) {
    alert(error.response?.data?.errors?.estado_legal || error.response?.data?.error || 'Error al aprobar personería.')
  }
}

async function toggleActive(asociacion) {
  try {
    if (asociacion.activo) {
      await asociacionService.delete(asociacion.id)
    } else {
      await asociacionService.reactivar(asociacion.id)
    }
    await loadAsociaciones()
  } catch (error) {
    alert(error.response?.data?.error || 'Error al modificar el estado de la asociación.')
  }
}

onMounted(() => {
  loadAsociaciones()
})
</script>

<template>
  <section class="mt-8">
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h2 class="font-display text-xl font-bold text-ink">Asociaciones</h2>
        <p class="text-xs text-slate-500">Listado de asociaciones deportivas registradas.</p>
      </div>
      <button class="btn-primary" @click="openCreateModal">+ Nueva Asociación</button>
    </div>

    <div v-if="status === 'loading'" class="py-10 text-center text-sm text-slate-400">
      Cargando asociaciones…
    </div>

    <div v-else-if="status === 'error'" role="alert" class="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ errorMessage }}
    </div>

    <div v-else class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
          <tr>
            <th class="px-4 py-3">Asociación</th>
            <th class="px-4 py-3">Acceso / Correo Oficial</th>
            <th class="px-4 py-3">NIT / Sigla</th>
            <th class="px-4 py-3">Agrupación (Clubes / Atletas)</th>
            <th class="px-4 py-3">Nivel / Tipo</th>
            <th class="px-4 py-3">Estado Legal</th>
            <th class="px-4 py-3">Estado</th>
            <th class="px-4 py-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <template v-for="asociacion in asociaciones" :key="asociacion.id">
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3">
                <div class="font-semibold text-ink">{{ asociacion.nombre }}</div>
                <div class="text-xs text-slate-500">{{ asociacion.telefono || 'Sin teléfono' }}</div>
              </td>
              <td class="px-4 py-3 text-slate-700">
                <div class="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded inline-block">
                  {{ asociacion.users?.[0]?.email || asociacion.correo || 'Sin correo oficial' }}
                </div>
                <div v-if="asociacion.users?.[0]?.name" class="text-[11px] text-slate-500 mt-0.5">
                  👤 {{ asociacion.users[0].name }}
                </div>
              </td>
              <td class="px-4 py-3 text-slate-600">
                <div>NIT: {{ asociacion.nit }}</div>
                <div class="text-xs text-slate-400">Sigla: {{ asociacion.sigla || '—' }}</div>
              </td>
              <td class="px-4 py-3 text-xs">
                <button
                  type="button"
                  @click="toggleExpandAsoc(asociacion.id)"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 hover:bg-brand-50 hover:text-brand-700 hover:border-brand-200 transition"
                >
                  <span>{{ isExpandedAsoc(asociacion.id) ? '▼' : '▶' }}</span>
                  <span>{{ asociacion.clubes_count ?? asociacion.clubes?.length ?? 0 }} clubes · {{ totalDeportistasAsoc(asociacion) }} atletas</span>
                </button>
              </td>
              <td class="px-4 py-3 text-slate-600">
                <span class="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {{ asociacion.nivel || 'Departamental' }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="{
                    'bg-teal-100 text-teal-800': asociacion.estado_legal === 'Vigente',
                    'bg-amber-100 text-amber-800': asociacion.estado_legal === 'Pendiente',
                    'bg-red-100 text-red-800': asociacion.estado_legal === 'Suspendido' || asociacion.estado_legal === 'Cancelado'
                  }"
                >
                  {{ asociacion.estado_legal }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="asociacion.activo ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-500'"
                >
                  {{ asociacion.activo ? 'Activa' : 'Baja Lógica' }}
                </span>
              </td>
              <td class="px-3 py-2 text-center whitespace-nowrap">
                <div class="inline-flex items-center gap-0.5 rounded-lg border border-slate-200/80 bg-slate-50/90 p-0.5 shadow-2xs">
                  <!-- 1. Clubes -->
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-white hover:text-brand-700 hover:shadow-2xs transition"
                    title="Abrir agrupación de clubes y deportistas"
                    @click="verClubes(asociacion)"
                  >
                    <span class="text-brand-600">🏢</span>
                    <span>Clubes</span>
                  </button>

                  <!-- 2. Aprobar Legal (si está pendiente) -->
                  <button
                    v-if="asociacion.estado_legal === 'Pendiente'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-white hover:shadow-2xs transition"
                    title="Aprobar y certificar personería jurídica de la asociación"
                    @click="aprobarAsociacion(asociacion)"
                  >
                    <span>✓</span>
                    <span>Aprobar Legal</span>
                  </button>

                  <!-- 3. Editar -->
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-2xs transition"
                    title="Editar datos institucionales de la asociación"
                    @click="openEditModal(asociacion)"
                  >
                    <span class="text-slate-500">✏️</span>
                    <span>Editar</span>
                  </button>

                  <!-- 4. Baja / Activar (Baja Lógica) -->
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold hover:bg-white hover:shadow-2xs transition"
                    :class="asociacion.activo ? 'text-rose-600 hover:text-rose-700' : 'text-teal-600 hover:text-teal-700'"
                    :title="asociacion.activo ? 'Dar de baja lógica institucional' : 'Reactivar asociación'"
                    @click="toggleActive(asociacion)"
                  >
                    <span>{{ asociacion.activo ? '🚫' : '✓' }}</span>
                    <span>{{ asociacion.activo ? 'Baja' : 'Activar' }}</span>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="isExpandedAsoc(asociacion.id)" class="bg-slate-50/70">
              <td colspan="8" class="px-6 py-4 border-t border-slate-200">
                <div class="flex items-center justify-between mb-3">
                  <span class="text-xs font-bold uppercase tracking-wide text-slate-700">
                    Estructura jerárquica: {{ asociacion.nombre }} → Clubes → Deportistas
                  </span>
                  <button
                    type="button"
                    @click="verClubes(asociacion)"
                    class="rounded-lg bg-brand-600 px-3 py-1 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Gestionar Agrupación Completa →
                  </button>
                </div>

                <div v-if="!asociacion.clubes?.length" class="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500">
                  Esta asociación aún no tiene clubes afiliados dentro de su agrupación. Use <strong>Gestionar Agrupación Completa →</strong> para registrar el primer club.
                </div>

                <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div
                    v-for="club in asociacion.clubes"
                    :key="club.id"
                    class="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2"
                  >
                    <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <div class="font-bold text-xs text-slate-900">
                          🏟️ {{ club.nombre }} <span v-if="club.sigla" class="text-slate-400 font-normal">({{ club.sigla }})</span>
                        </div>
                        <div class="text-[11px] text-slate-500">
                          {{ club.deportistas?.length || 0 }} deportista(s) afiliado(s)
                        </div>
                      </div>
                      <button
                        type="button"
                        @click="router.push(`/dashboard/asociaciones/${asociacion.id}/clubes/${club.id}`)"
                        class="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                      >
                        Abrir Club →
                      </button>
                    </div>

                    <div v-if="!club.deportistas?.length" class="text-[11px] text-slate-400 italic">
                      Sin deportistas registrados en este club.
                    </div>
                    <ul v-else class="space-y-1 text-[11px] max-h-40 overflow-y-auto">
                      <li
                        v-for="dep in club.deportistas"
                        :key="dep.id"
                        class="flex items-center justify-between gap-2 rounded bg-slate-50 px-2 py-1"
                      >
                        <span class="font-medium text-slate-800 truncate">
                          {{ dep.nombres }} {{ dep.apellidos }} <span class="text-slate-400 font-mono">({{ dep.ci }})</span>
                        </span>
                        <span class="shrink-0 flex items-center gap-1 text-[10px]">
                          <span
                            class="rounded px-1.5 py-0.2 font-bold"
                            :class="dep.estado_afiliacion_club === 'aceptado' ? 'bg-emerald-100 text-emerald-800' : (dep.estado_afiliacion_club === 'rechazado' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800')"
                          >
                            Club: {{ dep.estado_afiliacion_club }}
                          </span>
                          <span
                            class="rounded px-1.5 py-0.2 font-bold"
                            :class="dep.estado_afiliacion_asociacion === 'aceptado' ? 'bg-emerald-100 text-emerald-800' : (dep.estado_afiliacion_asociacion === 'rechazado' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800')"
                          >
                            Asoc: {{ dep.estado_afiliacion_asociacion }}
                          </span>
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </td>
            </tr>
          </template>
          <tr v-if="!asociaciones.length">
            <td colspan="8" class="px-4 py-8 text-center text-slate-400">No hay asociaciones registradas.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Crear / Editar Asociación -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h3 class="mb-1 font-display text-lg font-bold text-ink">
          {{ editingAsociacion ? 'Editar Asociación' : 'Nueva Asociación' }}
        </h3>
        <p class="text-xs text-slate-500 mb-4">
          Datos institucionales de la Asociación Departamental y credenciales de acceso unificadas.
        </p>

        <form class="space-y-4 text-xs" @submit.prevent="submitForm">
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Nombre de la Asociación *</label>
            <input v-model="form.nombre" type="text" class="input-field text-sm" placeholder="ej. Asociación Departamental de Fútbol" required :disabled="saving" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">NIT *</label>
              <input v-model="form.nit" type="text" class="input-field font-mono" placeholder="ej. 1028374901" required :disabled="saving" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Sigla</label>
              <input v-model="form.sigla" type="text" class="input-field" placeholder="ej. ADF" :disabled="saving" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Nivel</label>
              <select v-model="form.nivel" class="input-field" :disabled="saving">
                <option value="Departamental">Departamental</option>
                <option value="Municipal">Municipal</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Tipo de Disciplina</label>
              <select v-model="form.tipo_disciplina" class="input-field" :disabled="saving">
                <option value="conjunto">Conjunto</option>
                <option value="individual">Individual</option>
              </select>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">N° Personería Jurídica</label>
            <input v-model="form.personeria_juridica" type="text" class="input-field" placeholder="ej. Res. Adm. 123/2020" :disabled="saving" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Teléfono</label>
              <input v-model="form.telefono" type="text" class="input-field" placeholder="ej. 64-12345" :disabled="saving" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Correo Oficial (Usuario de Acceso) *</label>
              <input v-model="form.correo" type="email" class="input-field font-semibold text-ink" placeholder="ej. asociacion@sedede.gob.bo" required :disabled="saving" />
              <p class="text-[10px] text-slate-400 mt-0.5">Correo único de contacto oficial y acceso institucional.</p>
            </div>
          </div>

          <!-- SECCIÓN DE DIRECTIVA Y ROTACIÓN DE CREDENCIALES -->
          <div class="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                👤 Directiva / Presidente & Acceso
              </span>
              <span class="rounded bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                Rotación de Mando
              </span>
            </div>
            <p class="text-[11px] text-amber-800 leading-relaxed">
              En caso de renovación o rotación de directiva, actualice el nombre del presidente/representante y asigne una nueva contraseña si se requiere entregar el acceso. Al guardar, el correo oficial y las credenciales se sincronizan en el acto.
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label class="block font-semibold text-slate-700 mb-1 text-[11px]">Nombre de la Autoridad / Presidente</label>
                <input v-model="form.usuario_nombre" type="text" placeholder="Ej: Dr. Roberto Gómez" class="input-field bg-white text-xs" :disabled="saving" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1 text-[11px]">{{ editingAsociacion ? 'Nueva Contraseña (Opcional)' : 'Contraseña Inicial (Opcional)' }}</label>
                <input v-model="form.usuario_password" type="text" placeholder="Dejar en blanco para mantener actual" class="input-field bg-white text-xs font-mono" :disabled="saving" />
                <PasswordRequisitos v-if="form.usuario_password" :valor="form.usuario_password" />
              </div>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">Dirección / Sede</label>
            <input v-model="form.direccion" type="text" class="input-field" placeholder="ej. Av. Jaime Mendoza #450" :disabled="saving" />
          </div>

          <div v-if="formError" role="alert" class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {{ formError }}
          </div>

          <div class="flex justify-end gap-3 pt-3 border-t">
            <button type="button" class="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800" :disabled="saving" @click="closeModal">
              Cancelar
            </button>
            <button type="submit" class="btn-primary" :disabled="saving">
              {{ saving ? 'Guardando…' : 'Guardar Cambios' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
