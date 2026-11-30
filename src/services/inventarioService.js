import api from './api'

function unwrap(response) {
  return response.data?.data ?? response.data
}

export const inventarioService = {
  // Resumen operativo
  async getResumen() {
    const { data } = await api.get('/inventario/resumen')
    return data.data
  },

  // Almacenes
  async listAlmacenes(params = {}) {
    const res = await api.get('/inventario/almacenes', { params: { per_page: 100, ...params } })
    return unwrap(res)
  },
  async createAlmacen(payload) {
    const res = await api.post('/inventario/almacenes', payload)
    return unwrap(res)
  },
  async updateAlmacen(id, payload) {
    const res = await api.put(`/inventario/almacenes/${id}`, payload)
    return unwrap(res)
  },
  async desactivarAlmacen(id) {
    const res = await api.post(`/inventario/almacenes/${id}/desactivar`)
    return unwrap(res)
  },
  async reactivarAlmacen(id) {
    const res = await api.post(`/inventario/almacenes/${id}/reactivar`)
    return unwrap(res)
  },
  async deleteAlmacen(id) {
    await api.delete(`/inventario/almacenes/${id}`)
  },
  async listResponsables() {
    const res = await api.get('/inventario/responsables')
    return unwrap(res)
  },

  // Familias / Tipos de Ítem
  async listTiposItem(params = {}) {
    const res = await api.get('/inventario/tipos-item', { params: { per_page: 100, ...params } })
    return unwrap(res)
  },
  async createTipoItem(payload) {
    const res = await api.post('/inventario/tipos-item', payload)
    return unwrap(res)
  },
  async updateTipoItem(id, payload) {
    const res = await api.put(`/inventario/tipos-item/${id}`, payload)
    return unwrap(res)
  },
  async desactivarTipoItem(id) {
    const res = await api.post(`/inventario/tipos-item/${id}/desactivar`)
    return unwrap(res)
  },
  async reactivarTipoItem(id) {
    const res = await api.post(`/inventario/tipos-item/${id}/reactivar`)
    return unwrap(res)
  },
  async deleteTipoItem(id) {
    await api.delete(`/inventario/tipos-item/${id}`)
  },

  // Catálogo de Ítems
  async listItems(params = {}) {
    const res = await api.get('/inventario/items', { params: { per_page: 100, ...params } })
    return unwrap(res)
  },
  async createItem(payload) {
    const res = await api.post('/inventario/items', payload)
    return unwrap(res)
  },
  async updateItem(id, payload) {
    const res = await api.put(`/inventario/items/${id}`, payload)
    return unwrap(res)
  },
  async desactivarItem(id) {
    const res = await api.post(`/inventario/items/${id}/desactivar`)
    return unwrap(res)
  },
  async reactivarItem(id) {
    const res = await api.post(`/inventario/items/${id}/reactivar`)
    return unwrap(res)
  },
  async deleteItem(id) {
    await api.delete(`/inventario/items/${id}`)
  },

  // Lotes
  async listLotes(params = {}) {
    const res = await api.get('/inventario/lotes', { params: { per_page: 100, ...params } })
    return unwrap(res)
  },
  async listLotesPorVencer(dias = 30) {
    const res = await api.get('/inventario/lotes/por-vencer', { params: { dias } })
    return unwrap(res)
  },
  async createLote(payload) {
    const res = await api.post('/inventario/lotes', payload)
    return unwrap(res)
  },
  async updateLote(id, payload) {
    const res = await api.put(`/inventario/lotes/${id}`, payload)
    return unwrap(res)
  },
  async desactivarLote(id) {
    const res = await api.post(`/inventario/lotes/${id}/desactivar`)
    return unwrap(res)
  },
  async reactivarLote(id) {
    const res = await api.post(`/inventario/lotes/${id}/reactivar`)
    return unwrap(res)
  },

  // Existencias y Kardex
  async listExistencias(params = {}) {
    const { data } = await api.get('/inventario/existencias', { params: { listado: 1, ...params } })
    return data
  },
  async getSaldoItem(itemId, almacenId = null) {
    const params = { item_id: itemId }
    if (almacenId) params.almacen_id = almacenId
    const res = await api.get('/inventario/existencias', { params })
    return unwrap(res)
  },
  async listMovimientos(params = {}) {
    const res = await api.get('/inventario/movimientos', { params: { per_page: 100, ...params } })
    return unwrap(res)
  },
  async registrarMovimiento(payload) {
    const res = await api.post('/inventario/movimientos', payload)
    return unwrap(res)
  },

  // Vínculo Trámites <-> Almacenes
  async listTramiteMateriales(tramiteId) {
    const res = await api.get(`/tramites/${tramiteId}/materiales`)
    return unwrap(res)
  },
  async addTramiteMaterial(tramiteId, payload) {
    const res = await api.post(`/tramites/${tramiteId}/materiales`, payload)
    return unwrap(res)
  },
  async entregarTramiteMaterial(tramiteId, materialId, payload = {}) {
    const res = await api.post(`/tramites/${tramiteId}/materiales/${materialId}/entregar`, payload)
    return unwrap(res)
  },
  async devolverTramiteMaterial(tramiteId, materialId, payload) {
    const res = await api.post(`/tramites/${tramiteId}/materiales/${materialId}/devolver`, payload)
    return unwrap(res)
  },
  async deleteTramiteMaterial(tramiteId, materialId) {
    await api.delete(`/tramites/${tramiteId}/materiales/${materialId}`)
  },

  // Vínculo Calendario Anual <-> Almacenes
  async listCalendarioMateriales(eventoId) {
    const res = await api.get(`/calendario-anual/${eventoId}/materiales`)
    return unwrap(res)
  },
  async addCalendarioMaterial(eventoId, payload) {
    const res = await api.post(`/calendario-anual/${eventoId}/materiales`, payload)
    return unwrap(res)
  },
  async asignarCalendarioMaterial(eventoId, materialId, payload = {}) {
    const res = await api.post(`/calendario-anual/${eventoId}/materiales/${materialId}/asignar`, payload)
    return unwrap(res)
  },
  async devolverCalendarioMaterial(eventoId, materialId, payload) {
    const res = await api.post(`/calendario-anual/${eventoId}/materiales/${materialId}/devolver`, payload)
    return unwrap(res)
  },
  async deleteCalendarioMaterial(eventoId, materialId) {
    await api.delete(`/calendario-anual/${eventoId}/materiales/${materialId}`)
  },

  // Vínculo Asociaciones / Clubes <-> Almacenes
  async listAsociacionDotaciones(asociacionId) {
    const res = await api.get(`/asociaciones/${asociacionId}/dotaciones`)
    return unwrap(res)
  },
  async registrarAsociacionDotacion(asociacionId, payload) {
    const res = await api.post(`/asociaciones/${asociacionId}/dotaciones`, payload)
    return unwrap(res)
  },
}
