export const changeKinds = [
  { id: 'added', label: '新增' },
  { id: 'improved', label: '优化' },
  { id: 'fixed', label: '修复' },
  { id: 'security', label: '安全' },
]

export function releaseText(entry, language) {
  return language === 'en'
    ? { title: entry.title_en, content: entry.content_en }
    : { title: entry.title, content: entry.content }
}
