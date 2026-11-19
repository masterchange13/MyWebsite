import { defineStore } from 'pinia'
import { pluginsApi } from '@/api/pluginsApi'
import { canOpenPath } from '@/utils/pluginAccess'
import { useTimerStore } from '@/stores/timerStore'
let pending
export const usePluginStore = defineStore('plugins', {
  state: () => ({ permissions: [], owner: '', generation: 0 }),
  actions: {
    reset(owner = '') { this.generation++; this.owner = owner; this.permissions = []; pending = null },
    canOpen(path) { return canOpenPath(path, this.permissions) },
    async refresh() {
      if (pending) return pending
      const generation = this.generation
      const operation = pluginsApi.access().then(response => {
        if (generation === this.generation) {
          if (this.canOpen('/timer') && !canOpenPath('/timer', response.data.items)) {
            useTimerStore().reset(); useTimerStore().resetStopwatch()
          }
          this.permissions = response.data.items
        }
      }).catch(error => { if (generation === this.generation) this.permissions = []; throw error })
      pending = operation
      try { await operation } finally { if (pending === operation) pending = null }
    }
  }
})
