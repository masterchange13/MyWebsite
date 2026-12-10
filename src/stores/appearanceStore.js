import { defineStore } from 'pinia'
import { appearanceApi } from '@/api/appearanceApi'
import { normalizeAppearance } from '@/utils/appearance'
import { getErrorMessage } from '@/utils/requestError'

export const useAppearanceStore = defineStore('appearance', {
  state: () => ({ owner: '', settings: null, themes: [], version: 0, preview: null, ready: false, loading: false, saving: false, error: '', generation: 0 }),
  actions: {
    async load(owner) {
      const generation = ++this.generation
      this.owner = owner || ''; this.settings = null; this.themes = []; this.version = 0; this.preview = null
      this.error = ''; this.ready = false; this.loading = !!owner; this.saving = false
      if (!owner) return
      try {
        const response = await appearanceApi.get()
        if (generation !== this.generation) return
        this.accept(response.data); this.ready = true
      } catch (exception) { if (generation === this.generation) this.error = getErrorMessage(exception) }
      finally { if (generation === this.generation) this.loading = false }
    },
    accept(data) {
      this.settings = Object.keys(data.settings).length ? normalizeAppearance(data.settings) : null
      this.themes = data.themes || []
      this.version = data.version; this.preview = null
    },
    async persist(settings, reset = false, themeName = '') {
      if (!this.owner || !this.ready || this.saving) return false
      const generation = this.generation
      this.saving = true; this.error = ''
      try {
        const response = reset ? await appearanceApi.reset(this.version) : await appearanceApi.save(normalizeAppearance(settings), this.version, themeName)
        if (generation !== this.generation) return false
        this.accept(response.data)
        return true
      } catch (exception) { if (generation === this.generation) this.error = getErrorMessage(exception); return false }
      finally { if (generation === this.generation) this.saving = false }
    },
    async removeTheme(id) {
      if (!this.owner || !this.ready || this.saving) return false
      const generation = this.generation
      this.saving = true; this.error = ''
      try {
        const response = await appearanceApi.removeTheme(id, this.version)
        if (generation !== this.generation) return false
        this.accept(response.data)
        return true
      } catch (exception) { if (generation === this.generation) this.error = getErrorMessage(exception); return false }
      finally { if (generation === this.generation) this.saving = false }
    },
  },
})
