import request from '@/utils/request'

const login = ({ username, password }) => {
  return request({
    url: '/users/login/',
    method: 'post',
    withCredentials: true,
    silentError: true,
    data: { username, password }
  })
}

const register = ({ username, password, email }) => {
  return request.post('/users/register/', { username, password, email }, { silentError: true })
}

const getCurrentUser = () => {
  return request.get('/users/me/')
}

const getUserDetail = ({ id, username } = {}) => {
  return request.get('/users/detail/', {
    params: { id, username },
    silentError: true
  })
}

const updateUser = (payload) => {
  return request.post('/users/update/', payload)
}

const logout = () => {
  return request.post('/users/logout/')
}

export const userApi = {
  login,
  register,
  getCurrentUser,
  getUserDetail,
  updateUser,
  uploadAvatar: (file) => { const data = new FormData(); data.append('avatar', file); return request.post('/users/avatar/', data); },
  removeAvatar: () => request.delete('/users/avatar/'),
  logout
}
