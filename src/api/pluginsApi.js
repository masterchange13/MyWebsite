import { request } from '@/utils/request'
const options = { showLoading: false, silentError: true }
export const pluginsApi = {
  access: () => request.get('/plugins/access/', options),
  list: (params, signal) => request.get('/plugins/', { ...options, params, signal }),
  publish: (data) => request.post('/plugins/', data, options),
  update: (id, data) => request.patch(`/plugins/${id}/`, data, options),
  withdraw: (id) => request.delete(`/plugins/${id}/`, options),
  install: (id) => request.post(`/plugins/${id}/install/`, {}, options),
  uninstall: (id) => request.delete(`/plugins/${id}/install/`, options),
}
