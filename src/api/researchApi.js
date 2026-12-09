import request from '@/utils/request'
const options = { showLoading: false, silentError: true }
export const researchApi = {
  overview: () => request.get('/research/overview/', options),
  list: (params, signal) => request.get('/research/entries/', { ...options, params, signal }),
  create: data => request.post('/research/entries/', data, options),
  update: (id, data) => request.patch(`/research/entries/${id}/`, data, options),
  remove: (id, version) => request.delete(`/research/entries/${id}/`, { ...options, data: { version } }),
  progress: (lesson, completed) => completed ? request.post(`/research/progress/${lesson}/`, {}, options) : request.delete(`/research/progress/${lesson}/`, options),
}
