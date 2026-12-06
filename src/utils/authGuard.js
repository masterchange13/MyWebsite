const publicPaths = new Set(['/', '/register', '/manage/login'])
export const isPublicPage = path => publicPaths.has(path)

export function safeReturnPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || /[\\\s\u0000-\u001f]/u.test(value)) return '/navigator'
  const pathname = value.split(/[?#]/)[0]
  return isPublicPage(pathname) ? '/navigator' : value
}
export function loginLocation(path, unavailable = false) {
  const management = typeof path === 'string' && (path === '/manage' || path.startsWith('/manage/'))
  return { path: management ? '/manage/login' : '/', query: { redirect: safeReturnPath(path), ...(unavailable ? { auth: 'unavailable' } : {}) }, replace: true }
}

export function createSessionGuard({ fetchUser, acceptUser, clearUser }) {
  return async to => {
    if (isPublicPage(to.path)) return true
    try {
      const response = await fetchUser()
      if (response?.code === 200 && response.data?.username) {
        acceptUser(response.data)
        if (to.meta?.requiresAdvanced && response.data.is_advanced !== true) return { path: '/manage/login', query: { denied: '1' }, replace: true }
        return true
      }
      clearUser()
      return loginLocation(to.fullPath)
    } catch (error) {
      clearUser()
      return loginLocation(to.fullPath, error.response?.status !== 401)
    }
  }
}
