import api from './api'

export const busService = {
  async resumen(params = {}) {
    const { data } = await api.get('/buses/resumen', { params })
    return data.data
  },

  async listBuses(params = {}) {
    const { data } = await api.get('/buses', { params })
    return data.data || []
  },

  async createBus(payload) {
    const { data } = await api.post('/buses', payload)
    return data.data
  },

  async updateBus(id, payload) {
    const { data } = await api.put(`/buses/${id}`, payload)
    return data.data
  },

  async deleteBus(id) {
    const { data } = await api.delete(`/buses/${id}`)
    return data
  },

  async listChoferes() {
    const { data } = await api.get('/buses/choferes')
    return data.data || []
  },

  async createChofer(payload) {
    const { data } = await api.post('/buses/choferes', payload)
    return data.data
  },

  async getPresupuesto(params = {}) {
    const { data } = await api.get('/buses/presupuesto', { params })
    return data.data
  },

  async updatePresupuesto(payload) {
    const { data } = await api.put('/buses/presupuesto', payload)
    return data.data
  },

  async listTramitesTransporte() {
    const { data } = await api.get('/buses/tramites-transporte')
    return data.data || []
  },

  async listBitacoras(params = {}) {
    const { data } = await api.get('/buses/bitacoras', { params })
    return data.data || []
  },

  async createBitacora(payload) {
    const { data } = await api.post('/buses/bitacoras', payload)
    return data.data
  },

  async updateBitacora(id, payload) {
    const { data } = await api.put(`/buses/bitacoras/${id}`, payload)
    return data.data
  },

  async cambiarEstadoBitacora(id, payload) {
    const { data } = await api.patch(`/buses/bitacoras/${id}/estado`, payload)
    return data.data
  },

  async listGastos(params = {}) {
    const { data } = await api.get('/buses/gastos', { params })
    return data.data || []
  },

  async createGasto(payload) {
    const { data } = await api.post('/buses/gastos', payload)
    return data.data
  },

  async deleteGasto(id) {
    const { data } = await api.delete(`/buses/gastos/${id}`)
    return data
  },

  async listMantenimientos(params = {}) {
    const { data } = await api.get('/buses/mantenimientos', { params })
    return data.data || []
  },

  async createMantenimiento(payload) {
    const { data } = await api.post('/buses/mantenimientos', payload)
    return data.data
  },

  async updateMantenimiento(id, payload) {
    const { data } = await api.put(`/buses/mantenimientos/${id}`, payload)
    return data.data
  },
}
