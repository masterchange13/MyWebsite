const primaryIds = new Set(['research', 'plugins', 'navigator', 'appLauncher', 'blog'])

export function prominentNavigation(entries) {
  return ['blog', 'author', 'plugins'].map(id => entries.find(entry => entry.id === id)).filter(Boolean)
}

export const navigationDescriptions = {
  research: '科研方法、论文笔记与研究计划', plugins: '发现和管理你的工具', navigator: '常用网站，一处直达', appLauncher: '打开常用桌面应用', blog: '阅读与浏览站内文章',
  chat: '联系人与实时消息', changelog: '了解网站的最新变化', guide: '功能说明与使用指南', feedback: '提交建议与问题反馈', author: '关于作者与本站',
  appearance: '主题、配色与阅读偏好', siteSettings: '全站外观与导航配置', systemMonitor: '查看服务器运行状态', management: '管理账号、内容与网站配置',
  ebooks: '阅读 PDF、EPUB 与文本书籍', video: '摄像头与实时画面', document: '记录灵感与编辑文档', music: '你的音乐与播放列表', transfer: '上传与管理文件', todoList: '整理待办与工作事项',
  terminal: '连接服务器命令行', agent: '与智能助手交流', qiMen: '排盘与传统文化探索', timer: '专注计时与秒表', calculator: '快速进行表达式计算', decision: '随机选择与决策辅助', email: '编辑与发送邮件', timetable: '安排课程与日程',
  calligraphy: '笔法、墨法与结字练习', sealCarving: '印稿布局与篆刻入门',
}

export function primaryNavigation(entries, limit = 4) {
  return entries.filter(entry => entry.type === 'submenu' || primaryIds.has(entry.id)).slice(0, limit)
}

function matches(item, query, group, translate) {
  const terms = String(query).normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  const text = `${item.id} ${item.label} ${group} ${translate(navigationDescriptions[item.id] || '')}`.normalize('NFKC').toLocaleLowerCase()
  return terms.every(term => text.includes(term))
}

export function navigationSections(entries, query = '', translate = value => value) {
  const quick = entries.filter(entry => entry.type !== 'submenu' && matches(entry, query, translate('快捷入口'), translate))
  const groups = entries.filter(entry => entry.type === 'submenu').map(entry => ({
    id: entry.id, label: entry.label,
    items: entry.items.filter(item => matches(item, query, entry.label, translate)).map(item => ({ ...item, icon: item.icon || entry.icon })),
  })).filter(group => group.items.length)
  return [...(quick.length ? [{ id: 'quick', label: translate('快捷入口'), items: quick }] : []), ...groups]
}

export function currentNavigation(entries, path) {
  for (const entry of entries) {
    const items = entry.type === 'submenu' ? entry.items : [entry]
    for (const item of items) {
      if ((item.activePaths || [item.path]).some(target => target && (path === target || path.startsWith(`${target}/`)))) return { ...item, parentId: entry.id }
    }
  }
  return null
}
