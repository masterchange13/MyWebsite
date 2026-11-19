import { defineStore } from 'pinia'
import request from '@/utils/request'
import { locale, setLocale } from '@/i18n'

export const useLanguageStore = defineStore('language', {
  state: () => ({ saving: false, error: '', savedToAccount: false, generation: 0, pendingLanguage: '' }),
  actions: {
    async load() {
      const generation = ++this.generation
      this.pendingLanguage = ''
      try {
        const response = await request.get('/users/language/', { silentError: true, showLoading: false })
        if (generation !== this.generation) return
        setLocale(response.data.language)
        this.savedToAccount = response.data.saved_to_account
        this.error = ''
      } catch { if (generation === this.generation) this.error = '无法读取语言设置，请稍后重试。' }
    },
    async change(language) {
      if (this.saving || !['zh-CN', 'en'].includes(language) || language === locale.value) return
      const generation = ++this.generation
      this.pendingLanguage = language
      this.saving = true
      this.error = ''
      try {
        const response = await request.post('/users/language/', { language }, { silentError: true, showLoading: false })
        if (generation !== this.generation) return
        setLocale(response.data.language)
        this.savedToAccount = response.data.saved_to_account
        this.pendingLanguage = ''
      } catch { if (generation === this.generation) this.error = '语言设置保存失败，请重试。' }
      finally { this.saving = false }
    },
    retry() {
      return this.pendingLanguage ? this.change(this.pendingLanguage) : this.load()
    }
  }
})
