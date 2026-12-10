import api from './api'
import { useAuthStore } from '../stores/auth'

export const asociacionService = {
  async list(params = {}) {
    const auth = useAuthStore();
    // El delegado de club recibe solo su asociación (el backend ya lo acota).
    if (!auth.can('asociaciones.ver') && auth.user?.role?.nombre !== 'club') return [];
    const { data } = await api.get('/asociaciones', { params: { per_page: 100, ...params } })
    return Array.isArray(data.data) ? data.data : (data.data?.data || [])
  },

  async get(id) {
    const { data } = await api.get(`/asociaciones/${id}`)
    return data.data
  },

  async create(payload) {
    const { data } = await api.post('/asociaciones', payload)
    // Si no se indicó contraseña, el backend genera una y la devuelve una sola vez.
    return data.password_inicial ? { ...data.data, password_inicial: data.password_inicial } : data.data
  },

  async update(id, payload) {
    const { data } = await api.put(`/asociaciones/${id}`, payload)
    return data.data
  },

  async delete(id) {
    const { data } = await api.delete(`/asociaciones/${id}`)
    return data.data
  },

  async reactivar(id) {
    const { data } = await api.post(`/asociaciones/${id}/reactivar`)
    return data.data
  },

  // RF1: requisitos de base social (incluye municipales integradas si es departamental)
  async getRequisitos(id) {
    const { data } = await api.get(`/asociaciones/${id}/requisitos`)
    return data.data
  },

  // Integra una asociación municipal a una departamental (Ley 339/2017 art. 15.II)
  async integrarMunicipal(id, asociacionMunicipalId) {
    const { data } = await api.post(`/asociaciones/${id}/municipales`, {
      asociacion_municipal_id: asociacionMunicipalId,
    })
    return data.data
  },

  // Quita la integración municipal (baja lógica; se puede volver a integrar)
  async desintegrarMunicipal(id, municipalId) {
    const { data } = await api.delete(`/asociaciones/${id}/municipales/${municipalId}`)
    return data.data
  },

  // Directivos (RF3): no se borran, se cierra o reabre el mandato
  async listDirectivos(asociacionId) {
    const auth = useAuthStore();
    if (!auth.can('asociaciones.ver_miembros')) return [];
    const { data } = await api.get(`/asociaciones/${asociacionId}/directivos`, { params: { per_page: 100 } })
    return Array.isArray(data.data) ? data.data : (data.data?.data || [])
  },

  async createDirectivo(asociacionId, payload) {
    const { data } = await api.post(`/asociaciones/${asociacionId}/directivos`, payload)
    return data.data
  },

  async deshabilitarDirectivo(asociacionId, directivoId) {
    const { data } = await api.delete(`/asociaciones/${asociacionId}/directivos/${directivoId}`)
    return data.data
  },

  async habilitarDirectivo(asociacionId, directivoId) {
    const { data } = await api.post(`/asociaciones/${asociacionId}/directivos/${directivoId}/reactivar`)
    return data.data
  },

  // Clubes
  async listClubes(asociacionId) {
    const auth = useAuthStore();
    // El delegado de club recibe solo su propio club (el backend ya lo acota).
    if (!auth.can('asociaciones.ver_miembros') && auth.user?.role?.nombre !== 'club') return [];
    const { data } = await api.get(`/asociaciones/${asociacionId}/clubes`, { params: { per_page: 100 } })
    return Array.isArray(data.data) ? data.data : (data.data?.data || [])
  },

  async createClub(asociacionId, payload) {
    const { data } = await api.post(`/asociaciones/${asociacionId}/clubes`, payload)
    return data.password_inicial ? { ...data.data, password_inicial: data.password_inicial } : data.data
  },

  async updateClub(asociacionId, clubId, payload) {
    const { data } = await api.put(`/asociaciones/${asociacionId}/clubes/${clubId}`, payload)
    return data.data
  },

  async deleteClub(asociacionId, clubId) {
    const { data } = await api.delete(`/asociaciones/${asociacionId}/clubes/${clubId}`)
    return data.data
  },

  // Deportistas de la Asociación (Validación en 2 fases y seleccionado)
  async getDeportistas(asociacionId, params = {}) {
    const { data } = await api.get(`/asociaciones/${asociacionId}/deportistas`, { params })
    return data
  },

  async aceptarDeportista(asociacionId, deportistaId, payload = {}) {
    const { data } = await api.post(`/asociaciones/${asociacionId}/deportistas/${deportistaId}/aceptar`, payload)
    return data
  },

  async rechazarDeportista(asociacionId, deportistaId, payload) {
    const { data } = await api.post(`/asociaciones/${asociacionId}/deportistas/${deportistaId}/rechazar`, payload)
    return data
  },

  // Trámites de deportistas de la asociación
  async getTramites(asociacionId, params = {}) {
    const { data } = await api.get(`/asociaciones/${asociacionId}/tramites`, { params })
    return data
  },
}
