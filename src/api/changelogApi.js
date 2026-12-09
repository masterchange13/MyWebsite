import request from '@/utils/request'

export const changelogApi = {
  list: (params, signal) => request.get('/changelog/', { params, signal, showLoading: false, silentError: true }),
}
