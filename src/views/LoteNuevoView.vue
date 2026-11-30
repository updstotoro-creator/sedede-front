<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInventarioStore } from '../stores/inventario'
import { mensajeDeError } from '../utils/validaciones'

const router = useRouter()
const store = useInventarioStore()

const form = reactive({
  item_id: '',
  numero_lote: '',
  fecha_fabricacion: '',
  fecha_vencimiento: '',
  observaciones: '',
})

const saving = ref(false)
const errorMsg = ref('')

const itemsConControlLote = computed(() =>
  store.items.filter((i) => i.activo && i.tipo?.controla_lote)
)

const itemSeleccionado = computed(() =>
  itemsConControlLote.value.find((i) => Number(i.id) === Number(form.item_id)) || null
)

onMounted(async () => {
  await store.fetchItems({ controla_lote: 1, activo: 1 })
  if (itemsConControlLote.value.length > 0) {
    form.item_id = itemsConControlLote.value[0].id
  }
})

async function submitForm() {
  saving.value = true
  errorMsg.value = ''
  try {
    await store.addLote({
      item_id: Number(form.item_id),
      numero_lote: form.numero_lote.trim(),
      fecha_fabricacion: form.fecha_fabricacion || null,
      fecha_vencimiento: form.fecha_vencimiento || null,
      observaciones: form.observaciones.trim() || null,
    })
    router.push({ name: 'dashboard-inventario-lotes' })
  } catch (err) {
    errorMsg.value = mensajeDeError(err, 'No se pudo registrar el lote')
  } finally {
    saving.value = false
  }
}

function cancelar() {
  router.push({ name: 'dashboard-inventario-lotes' })
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <div class="mb-5">
      <h2 class="text-xl font-bold text-gray-800">Registrar Nuevo Lote</h2>
      <p class="mt-1 text-sm text-gray-500">
        Complete los datos del lote. Solo se muestran ítems cuya familia tiene control de lote habilitado.
      </p>
    </div>

    <form class="space-y-5 rounded-xl border border-gray-100 bg-white p-6 shadow-sm" @submit.prevent="submitForm">
      <div v-if="errorMsg" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
        {{ errorMsg }}
      </div>

      <div>
        <label class="mb-1 block text-sm font-semibold text-gray-700">
          Ítem <span class="text-red-600">*</span>
        </label>
        <select
          v-model="form.item_id"
          required
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500"
        >
          <option value="" disabled>— Seleccione un ítem con control de lote —</option>
          <option v-for="it in itemsConControlLote" :key="it.id" :value="it.id">
            {{ it.codigo }} — {{ it.nombre }} ({{ it.tipo?.nombre }})
          </option>
        </select>
        <p v-if="itemSeleccionado?.tipo?.controla_vencimiento" class="mt-1 text-xs font-medium text-amber-700">
          Esta familia exige fecha de vencimiento obligatoria.
        </p>
      </div>

      <div>
        <label class="mb-1 block text-sm font-semibold text-gray-700">
          Número de Lote <span class="text-red-600">*</span>
        </label>
        <input
          v-model="form.numero_lote"
          type="text"
          placeholder="Ej: LOT-2026-015"
          required
          class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500"
        />
        <p class="mt-1 text-xs text-gray-500">Debe ser único para el ítem seleccionado.</p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label class="mb-1 block text-sm font-semibold text-gray-700">Fecha de Fabricación</label>
          <input
            v-model="form.fecha_fabricacion"
            type="date"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500"
          />
        </div>
        <div>
          <label class="mb-1 block text-sm font-semibold text-gray-700">
            Fecha de Vencimiento
            <span v-if="itemSeleccionado?.tipo?.controla_vencimiento" class="text-red-600">*</span>
          </label>
          <input
            v-model="form.fecha_vencimiento"
            type="date"
            :required="Boolean(itemSeleccionado?.tipo?.controla_vencimiento)"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500"
          />
        </div>
      </div>

      <div>
        <label class="mb-1 block text-sm font-semibold text-gray-700">Observaciones</label>
        <textarea
          v-model="form.observaciones"
          rows="3"
          placeholder="Notas adicionales sobre el lote..."
          class="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500"
        ></textarea>
      </div>

      <div class="flex justify-end gap-3 border-t border-gray-100 pt-4">
        <button
          type="button"
          class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          @click="cancelar"
        >
          Cancelar
        </button>
        <button
          type="submit"
          :disabled="saving || !form.item_id"
          class="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-green-800 disabled:opacity-50"
        >
          {{ saving ? 'Guardando...' : 'Guardar Lote' }}
        </button>
      </div>
    </form>
  </div>
</template>
