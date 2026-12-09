export const managementSections = [
  { path: '/manage', label: '管理概览', mark: '01' },
  { path: '/manage/users', label: '用户管理', mark: '02' },
  { path: '/manage/plugins', label: '插件管理', mark: '03' },
  { path: '/manage/documents', label: '文章管理', mark: '04' },
  { path: '/manage/comments', label: '评论管理', mark: '05' },
  { path: '/manage/feedback', label: '反馈管理', mark: '06' },
  { path: '/manage/settings', label: '网站配置', mark: '07' },
  { path: '/manage/audit', label: '操作日志', mark: '08' },
  { path: '/manage/releases', label: '更新日志管理', mark: '09' },
]
export function managementReturnPath(value) {
  if (typeof value !== 'string' || /[\\\s\u0000-\u001f]/u.test(value)) return '/manage'
  const path = value.split(/[?#]/)[0]
  return managementSections.some(section => section.path === path) ? value : '/manage'
}
export function editablePayload(schema, form, editing) {
  return Object.fromEntries(schema.fields.filter(field => !(editing && field.create_only) && !(field.type === 'password' && !form[field.key])).map(field => [field.key, form[field.key]]))
}
