// for spring-boot
// import axios from 'axios';
// import { ElMessage, ElLoading } from 'element-plus';

// let loadingInstance;

// function showError(message) {
//     ElMessage.error(message || '发生未知错误，请稍后重试。');
// }

// async function refreshAccessToken() {
//     const refreshToken = localStorage.getItem('refresh_token');
//     if (refreshToken) {
//         try {
//             const response = await axios.post('/api/auth/refresh', { refreshToken });
//             const newToken = response.data.token;
//             localStorage.setItem('token', newToken);
//             return newToken;
//         } catch (error) {
//             console.error('Token refresh failed:', error);
//             return null;
//         }
//     }
//     return null;
// }

// export const request = axios.create({
//     baseURL: '/api',
//     timeout: 10000,
// });

// request.interceptors.request.use(
//     config => {
//         const token = localStorage.getItem('token');
//         if (token) {
//             config.headers['Authorization'] = `Bearer ${token}`;
//         }
//         loadingInstance = ElLoading.service({
//             lock: true,
//             text: '加载中...',
//             background: 'rgba(0, 0, 0, 0.7)'
//         });
//         return config;
//     },
//     error => {
//         if (loadingInstance) loadingInstance.close();
//         return Promise.reject(error);
//     }
// );

// request.interceptors.response.use(
//     response => {
//         const token = localStorage.getItem('token');
//         console.log(`Token: ${token}`)
//         if (loadingInstance) loadingInstance.close();
//         return response.data;
//     },
//     async error => {
//         if (loadingInstance) loadingInstance.close();
//         const response = error.response;
//         const status = response ? response.status : null;
//         const message = response?.data.error || error.message || '未知错误';

//         switch (status) {
//             case 401:
//                 const newToken = await refreshAccessToken();
//                 if (newToken) {
//                     error.config.headers['Authorization'] = `Bearer ${newToken}`;
//                     return axios.request(error.config);
//                 } else {
//                     showError('登录已过期，请重新登录。');
//                     localStorage.removeItem('token');
//                     setTimeout(() => {
//                         window.location.href = '/login';
//                     }, 1000);
//                 }
//                 break;
//             case 403:
//                 showError('没有权限访问该资源。');
//                 break;
//             case 404:
//                 showError('请求的资源未找到。');
//                 break;
//             case 500:
//                 showError('服务器内部错误，请稍后重试。');
//                 break;
//             default:
//                 showError(message || '发生未知错误。');
//         }

//         return Promise.reject(error);
//     }
// );

// export default request;


// for django
import axios from 'axios'
import { ElMessage, ElLoading } from 'element-plus'
import { getErrorMessage } from './requestError'
import { translateServerMessage } from '@/i18n'
import { notifySessionExpired, notifyManagementDenied } from './authEvents'

let loadingInstance
let loadingCount = 0

function showError(message) {
  ElMessage.error(message || '发生未知错误，请稍后重试。')
}

function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
  return ''
}

export const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true,
})

// CSRF token 缓存
let csrfPromise = null

async function ensureCsrfToken() {
  // 如果已有 cookie，直接返回
  if (getCookie('csrftoken')) return

  // 如果有正在进行的请求，等它完成
  if (csrfPromise) {
    await csrfPromise
    return
  }

  // 发起新请求获取 CSRF cookie
  csrfPromise = axios.get('/api/csrf/', {
    withCredentials: true,
    timeout: 5000,
    showLoading: false,
    silentError: true,
  }).then(() => {
    csrfPromise = null
  }).catch(() => {
    csrfPromise = null
  })

  await csrfPromise
}

// ================= 请求拦截器 =================
request.interceptors.request.use(
  async config => {
    const method = (config.method || 'get').toLowerCase()
    const safeMethods = new Set(['get', 'head', 'options', 'trace'])
    if (!safeMethods.has(method)) {
      // 确保 CSRF cookie 存在，没有则自动获取
      await ensureCsrfToken()
      const csrf = getCookie('csrftoken')
      if (csrf) {
        config.headers = config.headers || {}
        config.headers['X-CSRFToken'] = csrf
      }
    }

    config._showLoading = config.showLoading !== false
    if (config._showLoading) {
      loadingCount += 1
      if (!loadingInstance) {
        loadingInstance = ElLoading.service({
          lock: true,
          text: '加载中...',
          background: 'rgba(0, 0, 0, 0.7)'
        })
      }
    }

    return config
  },
  error => {
    if (loadingInstance) {
      loadingInstance.close()
      loadingInstance = null
      loadingCount = 0
    }
    return Promise.reject(error)
  }
)

function closeLoading(config) {
  if (!config?._showLoading) return
  loadingCount = Math.max(loadingCount - 1, 0)
  if (loadingCount === 0 && loadingInstance) {
    loadingInstance.close()
    loadingInstance = null
  }
}


// ================= 响应拦截器 =================
request.interceptors.response.use(
  response => {
    closeLoading(response.config)
    if (response.data?.code === 401 && !response.config.skipAuthRedirect) notifySessionExpired()
    if (response.data && typeof response.data === 'object') {
      for (const key of ['message', 'msg']) {
        if (typeof response.data[key] !== 'string') continue
        response.data[key] = translateServerMessage(response.data[key])
      }
    }
    return response.data
  },
  error => {
    closeLoading(error.config)
    if (error.response?.status === 401 && !error.config?.skipAuthRedirect) notifySessionExpired()
    if (error.response?.status === 403 && error.response?.data?.error === 'advanced_required') notifyManagementDenied()
    if (error.response?.data && typeof error.response.data === 'object') {
      for (const key of ['message', 'msg']) error.response.data[key] = translateServerMessage(error.response.data[key])
    }
    error.message = getErrorMessage(error)
    if (error?.config?.silentError || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }
    showError(error.message)
    return Promise.reject(error)
  }
)

export default request
