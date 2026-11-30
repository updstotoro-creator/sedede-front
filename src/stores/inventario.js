import { defineStore } from 'pinia'
import { inventarioService } from '../services/inventarioService'
import { escenarioService } from '../services/escenarioService'

export const useInventarioStore = defineStore('inventario', {
  state: () => ({
    almacenes: [],
    responsables: [],
    escenarios: [],
    tiposItem: [],
    items: [],
    lotes: [],
    existencias: [],
    existenciasResumen: { total_items: 0, total_registros: 0, con_stock: 0, sin_stock: 0, bajo_minimo: 0 },
    movimientos: [],
    loading: false,
    error: null,
  }),

  actions: {
    almacenRutaCompleta(id) {
      const partes = []
      let actual = this.almacenes.find((a) => a.id === id)
      const vistos = new Set()
      while (actual && !vistos.has(actual.id)) {
        vistos.add(actual.id)
        partes.unshift(actual.nombre)
        actual = this.almacenes.find((a) => a.id === actual.padre_id)
      }
      return partes.join(' > ')
    },

    tipoRutaCompleta(id) {
      const partes = []
      let actual = this.tiposItem.find((t) => t.id === id)
      const vistos = new Set()
      while (actual && !vistos.has(actual.id)) {
        vistos.add(actual.id)
        partes.unshift(actual.nombre)
        actual = this.tiposItem.find((t) => t.id === actual.padre_id)
      }
      return partes.join(' > ')
    },

    async fetchAlmacenes(params = {}) {
      this.loading = true
      this.error = null
      try {
        this.almacenes = await inventarioService.listAlmacenes(params)
      } finally {
        this.loading = false
      }
    },

    async fetchResponsables() {
      this.responsables = await inventarioService.listResponsables()
    },

    async fetchEscenarios() {
      this.escenarios = await escenarioService.list()
    },

    async addAlmacen(payload) {
      const creado = await inventarioService.createAlmacen(payload)
      await this.fetchAlmacenes()
      return creado
    },

    async updateAlmacen(id, payload) {
      const actualizado = await inventarioService.updateAlmacen(id, payload)
      await this.fetchAlmacenes()
      return actualizado
    },

    async toggleAlmacenActivo(almacen) {
      if (almacen.activo) {
        await inventarioService.desactivarAlmacen(almacen.id)
      } else {
        await inventarioService.reactivarAlmacen(almacen.id)
      }
      await this.fetchAlmacenes()
    },

    async fetchTiposItem(params = {}) {
      this.loading = true
      try {
        this.tiposItem = await inventarioService.listTiposItem(params)
      } finally {
        this.loading = false
      }
    },

    async addTipoItem(payload) {
      const creado = await inventarioService.createTipoItem(payload)
      await this.fetchTiposItem()
      return creado
    },

    async updateTipoItem(id, payload) {
      const actualizado = await inventarioService.updateTipoItem(id, payload)
      await this.fetchTiposItem()
      return actualizado
    },

    async toggleTipoItemActivo(tipo) {
      if (tipo.activo) {
        await inventarioService.desactivarTipoItem(tipo.id)
      } else {
        await inventarioService.reactivarTipoItem(tipo.id)
      }
      await this.fetchTiposItem()
    },

    async fetchItems(params = {}) {
      this.loading = true
      try {
        this.items = await inventarioService.listItems(params)
      } finally {
        this.loading = false
      }
    },

    async addItem(payload) {
      const creado = await inventarioService.createItem(payload)
      await this.fetchItems()
      return creado
    },

    async updateItem(id, payload) {
      const actualizado = await inventarioService.updateItem(id, payload)
      await this.fetchItems()
      return actualizado
    },

    async toggleItemActivo(item) {
      if (item.activo) {
        await inventarioService.desactivarItem(item.id)
      } else {
        await inventarioService.reactivarItem(item.id)
      }
      await this.fetchItems()
    },

    async fetchLotes(params = {}) {
      this.loading = true
      try {
        this.lotes = await inventarioService.listLotes(params)
      } finally {
        this.loading = false
      }
    },

    async addLote(payload) {
      const creado = await inventarioService.createLote(payload)
      await this.fetchLotes()
      return creado
    },

    async updateLote(id, payload) {
      const actualizado = await inventarioService.updateLote(id, payload)
      await this.fetchLotes()
      return actualizado
    },

    async toggleLoteActivo(lote) {
      if (lote.activo) {
        await inventarioService.desactivarLote(lote.id)
      } else {
        await inventarioService.reactivarLote(lote.id)
      }
      await this.fetchLotes()
    },

    async fetchExistencias(params = {}) {
      this.loading = true
      try {
        const res = await inventarioService.listExistencias(params)
        this.existencias = res.data ?? []
        this.existenciasResumen = res.resumen ?? { total_items: 0, total_registros: 0, con_stock: 0, sin_stock: 0, bajo_minimo: 0 }
      } finally {
        this.loading = false
      }
    },

    async fetchMovimientos(params = {}) {
      this.loading = true
      try {
        this.movimientos = await inventarioService.listMovimientos(params)
      } finally {
        this.loading = false
      }
    },

    async addMovimiento(payload) {
      const res = await inventarioService.registrarMovimiento(payload)
      await this.fetchMovimientos()
      return res
    },
  },
})
