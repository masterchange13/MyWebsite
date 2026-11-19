export const builtinRoutes = ['/timer', '/calculator', '/decision', '/timetable', '/qiMen', '/calligraphy', '/sealCarving', '/ebooks', '/agent', '/email', '/terminal', '/video']
export function builtinForPath(path) { return builtinRoutes.find(target => path === target || path.startsWith(`${target}/`)) }
export function canOpenPath(path, permissions) {
  const target = builtinForPath(path)
  return !target || permissions.some(plugin => plugin.builtin_route === target && plugin.installed && plugin.can_use)
}
export function installedMenu(entries, permissions) {
  return entries.map(entry => entry.type === 'submenu' ? { ...entry, items: entry.items.filter(item => canOpenPath(item.path, permissions)) } : entry).filter(entry => entry.type === 'submenu' ? entry.items.length : canOpenPath(entry.path, permissions))
}
