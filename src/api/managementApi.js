import request from '@/utils/request'
const options = { showLoading: false, silentError: true }
export const managementApi = {
  login: data => request.post('/management/login/', data, options),
  overview: () => request.get('/management/overview/', options),
  list: (resource, params, signal) => request.get(`/management/records/${resource}/`, { ...options, params, signal }),
  detail: (resource, id) => request.get(`/management/records/${resource}/${id}/`, options),
  create: (resource, data) => request.post(`/management/records/${resource}/`, data, options),
  update: (resource, id, data) => request.patch(`/management/records/${resource}/${id}/`, data, options),
  remove: (resource, id) => request.delete(`/management/records/${resource}/${id}/`, options),
}
