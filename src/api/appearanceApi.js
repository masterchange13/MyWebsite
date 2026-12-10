import request from '@/utils/request'
const options = { showLoading: false, silentError: true }
export const appearanceApi = {
  get: () => request.get('/users/appearance/', { ...options, skipAuthRedirect: true }),
  save: (settings, version, themeName = '') => request.post('/users/appearance/', { settings, version, ...(themeName ? { theme_name: themeName } : {}) }, options),
  reset: version => request.delete('/users/appearance/', { ...options, data: { version } }),
  removeTheme: (id, version) => request.delete(`/users/appearance/themes/${id}/`, { ...options, data: { version } }),
}
