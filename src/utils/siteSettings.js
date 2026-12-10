import { localizeData } from '../i18n/index.js'
export const themeOptions = localizeData([
  {
    id: 'cyber',
    name: 'Cyber Night',
    description: '默认的霓虹深色主题。',
    preview: ['#00f5ff', '#ff00cc', '#090a1a'],
    vars: {
      '--cyber-bg-1': '#090a1a',
      '--cyber-bg-2': '#0d1022',
      '--cyber-panel': 'rgba(8, 12, 28, 0.78)',
      '--cyber-border': 'rgba(0, 255, 255, 0.24)',
      '--cyber-text': '#d4f7ff',
      '--cyber-subtext': '#88a7bf',
      '--cyber-cyan': '#00f5ff',
      '--cyber-pink': '#ff00cc',
      '--app-bg-glow-left': 'rgba(0, 245, 255, 0.07)',
      '--app-bg-glow-right': 'rgba(255, 0, 204, 0.06)',
      '--app-shell-bg': 'linear-gradient(180deg, #090a1a 0%, #0d1022 100%)',
      '--app-header-bg': 'rgba(6, 8, 20, 0.9)',
      '--app-header-border': 'rgba(0, 220, 230, 0.16)',
      '--app-surface': 'rgba(8, 12, 28, 0.82)',
      '--app-surface-strong': 'rgba(6, 8, 20, 0.92)',
      '--app-surface-soft': 'rgba(0, 245, 255, 0.08)',
      '--app-surface-soft-alt': 'rgba(255, 0, 204, 0.12)',
      '--app-text-main': '#d4f7ff',
      '--app-text-strong': '#f0feff',
      '--app-text-muted': '#8dbec8',
      '--app-text-soft': '#88a7bf',
      '--app-accent': '#00f5ff',
      '--app-accent-strong': '#65d5dc',
      '--app-accent-soft': 'rgba(0, 245, 255, 0.12)',
      '--app-accent-alt': '#ff00cc',
      '--app-accent-alt-strong': '#cc79be',
      '--app-accent-alt-soft': 'rgba(255, 0, 204, 0.12)',
      '--app-shadow-soft': '0 0 10px rgba(0, 245, 255, 0.06)',
      '--app-shadow-strong': '0 10px 24px rgba(0, 220, 230, 0.05)',
      '--app-button-primary': 'linear-gradient(90deg, #ff007f 0%, #6f00ff 100%)',
      '--app-button-text': '#ffffff',
      '--login-character-1': '#ff9a9e',
      '--login-character-2': '#a18cd1',
      '--login-character-3': '#fad0c4'
    }
  },
  {
    id: 'aurora',
    name: 'Aurora Mint',
    description: '更柔和的蓝绿色冷调主题。',
    preview: ['#5ef2d6', '#7dc8ff', '#102134'],
    vars: {
      '--cyber-bg-1': '#081820',
      '--cyber-bg-2': '#102134',
      '--cyber-panel': 'rgba(10, 25, 35, 0.8)',
      '--cyber-border': 'rgba(94, 242, 214, 0.24)',
      '--cyber-text': '#dafcf7',
      '--cyber-subtext': '#92b8c0',
      '--cyber-cyan': '#5ef2d6',
      '--cyber-pink': '#7dc8ff',
      '--app-bg-glow-left': 'rgba(94, 242, 214, 0.08)',
      '--app-bg-glow-right': 'rgba(125, 200, 255, 0.08)',
      '--app-shell-bg': 'linear-gradient(180deg, #081820 0%, #102134 100%)',
      '--app-header-bg': 'rgba(8, 22, 29, 0.92)',
      '--app-header-border': 'rgba(94, 242, 214, 0.18)',
      '--app-surface': 'rgba(10, 25, 35, 0.82)',
      '--app-surface-strong': 'rgba(8, 20, 28, 0.94)',
      '--app-surface-soft': 'rgba(94, 242, 214, 0.1)',
      '--app-surface-soft-alt': 'rgba(125, 200, 255, 0.12)',
      '--app-text-main': '#dafcf7',
      '--app-text-strong': '#f0fffd',
      '--app-text-muted': '#9ad8d0',
      '--app-text-soft': '#92b8c0',
      '--app-accent': '#5ef2d6',
      '--app-accent-strong': '#97fff2',
      '--app-accent-soft': 'rgba(94, 242, 214, 0.12)',
      '--app-accent-alt': '#7dc8ff',
      '--app-accent-alt-strong': '#acdfff',
      '--app-accent-alt-soft': 'rgba(125, 200, 255, 0.14)',
      '--app-shadow-soft': '0 0 12px rgba(94, 242, 214, 0.07)',
      '--app-shadow-strong': '0 10px 24px rgba(94, 242, 214, 0.06)',
      '--app-button-primary': 'linear-gradient(90deg, #2fd6c3 0%, #3f8cff 100%)',
      '--app-button-text': '#062025',
      '--login-character-1': '#65e6d2',
      '--login-character-2': '#7dc8ff',
      '--login-character-3': '#a8f1ea'
    }
  },
  {
    id: 'sunset',
    name: 'Sunset Ember',
    description: '偏暖色的橙红夜景主题。',
    preview: ['#ffb36b', '#ff6b8f', '#20101a'],
    vars: {
      '--cyber-bg-1': '#120b12',
      '--cyber-bg-2': '#20101a',
      '--cyber-panel': 'rgba(28, 14, 20, 0.82)',
      '--cyber-border': 'rgba(255, 179, 107, 0.24)',
      '--cyber-text': '#fff0e8',
      '--cyber-subtext': '#c9a899',
      '--cyber-cyan': '#ffb36b',
      '--cyber-pink': '#ff6b8f',
      '--app-bg-glow-left': 'rgba(255, 179, 107, 0.08)',
      '--app-bg-glow-right': 'rgba(255, 107, 143, 0.08)',
      '--app-shell-bg': 'linear-gradient(180deg, #120b12 0%, #20101a 100%)',
      '--app-header-bg': 'rgba(24, 12, 18, 0.92)',
      '--app-header-border': 'rgba(255, 179, 107, 0.18)',
      '--app-surface': 'rgba(30, 16, 22, 0.84)',
      '--app-surface-strong': 'rgba(22, 11, 16, 0.94)',
      '--app-surface-soft': 'rgba(255, 179, 107, 0.1)',
      '--app-surface-soft-alt': 'rgba(255, 107, 143, 0.12)',
      '--app-text-main': '#fff0e8',
      '--app-text-strong': '#fff8f2',
      '--app-text-muted': '#f0c0a0',
      '--app-text-soft': '#c9a899',
      '--app-accent': '#ffb36b',
      '--app-accent-strong': '#ffd19f',
      '--app-accent-soft': 'rgba(255, 179, 107, 0.14)',
      '--app-accent-alt': '#ff6b8f',
      '--app-accent-alt-strong': '#ff9db5',
      '--app-accent-alt-soft': 'rgba(255, 107, 143, 0.14)',
      '--app-shadow-soft': '0 0 12px rgba(255, 179, 107, 0.08)',
      '--app-shadow-strong': '0 10px 24px rgba(255, 107, 143, 0.06)',
      '--app-button-primary': 'linear-gradient(90deg, #ff8a5b 0%, #ff4f88 100%)',
      '--app-button-text': '#fff7f0',
      '--login-character-1': '#ff9a76',
      '--login-character-2': '#ff6b8f',
      '--login-character-3': '#ffd0a8'
    }
  },
  {
    id: 'forest',
    name: 'Forest Signal',
    description: '偏森林感的深绿主题，冷静但更自然。',
    preview: ['#7dffb3', '#4ecdc4', '#0b1714'],
    vars: {
      '--cyber-bg-1': '#071310',
      '--cyber-bg-2': '#0d1f1a',
      '--cyber-panel': 'rgba(11, 25, 21, 0.82)',
      '--cyber-border': 'rgba(125, 255, 179, 0.22)',
      '--cyber-text': '#e7fff1',
      '--cyber-subtext': '#9cc8b2',
      '--cyber-cyan': '#7dffb3',
      '--cyber-pink': '#4ecdc4',
      '--app-bg-glow-left': 'rgba(125, 255, 179, 0.08)',
      '--app-bg-glow-right': 'rgba(78, 205, 196, 0.08)',
      '--app-shell-bg': 'linear-gradient(180deg, #071310 0%, #0d1f1a 100%)',
      '--app-header-bg': 'rgba(9, 20, 17, 0.92)',
      '--app-header-border': 'rgba(125, 255, 179, 0.16)',
      '--app-surface': 'rgba(11, 25, 21, 0.84)',
      '--app-surface-strong': 'rgba(8, 18, 15, 0.94)',
      '--app-surface-soft': 'rgba(125, 255, 179, 0.1)',
      '--app-surface-soft-alt': 'rgba(78, 205, 196, 0.12)',
      '--app-text-main': '#e7fff1',
      '--app-text-strong': '#f4fff8',
      '--app-text-muted': '#a6d7be',
      '--app-text-soft': '#8fb7a4',
      '--app-accent': '#7dffb3',
      '--app-accent-strong': '#b9ffd4',
      '--app-accent-soft': 'rgba(125, 255, 179, 0.14)',
      '--app-accent-alt': '#4ecdc4',
      '--app-accent-alt-strong': '#8ae5df',
      '--app-accent-alt-soft': 'rgba(78, 205, 196, 0.14)',
      '--app-shadow-soft': '0 0 12px rgba(125, 255, 179, 0.08)',
      '--app-shadow-strong': '0 10px 24px rgba(78, 205, 196, 0.06)',
      '--app-button-primary': 'linear-gradient(90deg, #3ac97b 0%, #1e9f95 100%)',
      '--app-button-text': '#062018',
      '--login-character-1': '#5dd39e',
      '--login-character-2': '#4ecdc4',
      '--login-character-3': '#b8ffd6'
    }
  },
  {
    id: 'midnightGold',
    name: 'Midnight Gold',
    description: '黑金对比更强，适合想要更稳重质感的界面。',
    preview: ['#f6c453', '#f08a24', '#111114'],
    vars: {
      '--cyber-bg-1': '#090909',
      '--cyber-bg-2': '#141416',
      '--cyber-panel': 'rgba(20, 20, 22, 0.84)',
      '--cyber-border': 'rgba(246, 196, 83, 0.22)',
      '--cyber-text': '#fff6df',
      '--cyber-subtext': '#c8b48a',
      '--cyber-cyan': '#f6c453',
      '--cyber-pink': '#f08a24',
      '--app-bg-glow-left': 'rgba(246, 196, 83, 0.07)',
      '--app-bg-glow-right': 'rgba(240, 138, 36, 0.08)',
      '--app-shell-bg': 'linear-gradient(180deg, #090909 0%, #141416 100%)',
      '--app-header-bg': 'rgba(14, 14, 16, 0.94)',
      '--app-header-border': 'rgba(246, 196, 83, 0.14)',
      '--app-surface': 'rgba(22, 22, 24, 0.84)',
      '--app-surface-strong': 'rgba(12, 12, 14, 0.96)',
      '--app-surface-soft': 'rgba(246, 196, 83, 0.1)',
      '--app-surface-soft-alt': 'rgba(240, 138, 36, 0.12)',
      '--app-text-main': '#fff6df',
      '--app-text-strong': '#fffaf0',
      '--app-text-muted': '#dfc88b',
      '--app-text-soft': '#bfa678',
      '--app-accent': '#f6c453',
      '--app-accent-strong': '#ffe29d',
      '--app-accent-soft': 'rgba(246, 196, 83, 0.14)',
      '--app-accent-alt': '#f08a24',
      '--app-accent-alt-strong': '#ffb05b',
      '--app-accent-alt-soft': 'rgba(240, 138, 36, 0.14)',
      '--app-shadow-soft': '0 0 12px rgba(246, 196, 83, 0.08)',
      '--app-shadow-strong': '0 10px 24px rgba(246, 196, 83, 0.06)',
      '--app-button-primary': 'linear-gradient(90deg, #e4af34 0%, #ef7d1e 100%)',
      '--app-button-text': '#221607',
      '--login-character-1': '#f6c453',
      '--login-character-2': '#f08a24',
      '--login-character-3': '#ffe3a7'
    }
  },
  {
    id: 'berry',
    name: 'Berry Neon',
    description: '偏莓果色的高饱和主题，更活跃一些。',
    preview: ['#ff77b7', '#7b8cff', '#170c18'],
    vars: {
      '--cyber-bg-1': '#120814',
      '--cyber-bg-2': '#1c1022',
      '--cyber-panel': 'rgba(26, 15, 32, 0.84)',
      '--cyber-border': 'rgba(255, 119, 183, 0.22)',
      '--cyber-text': '#fff0f8',
      '--cyber-subtext': '#caa0be',
      '--cyber-cyan': '#ff77b7',
      '--cyber-pink': '#7b8cff',
      '--app-bg-glow-left': 'rgba(255, 119, 183, 0.08)',
      '--app-bg-glow-right': 'rgba(123, 140, 255, 0.08)',
      '--app-shell-bg': 'linear-gradient(180deg, #120814 0%, #1c1022 100%)',
      '--app-header-bg': 'rgba(20, 11, 24, 0.94)',
      '--app-header-border': 'rgba(255, 119, 183, 0.16)',
      '--app-surface': 'rgba(28, 16, 34, 0.84)',
      '--app-surface-strong': 'rgba(18, 10, 22, 0.96)',
      '--app-surface-soft': 'rgba(255, 119, 183, 0.1)',
      '--app-surface-soft-alt': 'rgba(123, 140, 255, 0.12)',
      '--app-text-main': '#fff0f8',
      '--app-text-strong': '#fff8fc',
      '--app-text-muted': '#ebadd0',
      '--app-text-soft': '#c293b4',
      '--app-accent': '#ff77b7',
      '--app-accent-strong': '#ffadd2',
      '--app-accent-soft': 'rgba(255, 119, 183, 0.14)',
      '--app-accent-alt': '#7b8cff',
      '--app-accent-alt-strong': '#b4bcff',
      '--app-accent-alt-soft': 'rgba(123, 140, 255, 0.14)',
      '--app-shadow-soft': '0 0 12px rgba(255, 119, 183, 0.08)',
      '--app-shadow-strong': '0 10px 24px rgba(123, 140, 255, 0.06)',
      '--app-button-primary': 'linear-gradient(90deg, #ff5ba8 0%, #6d7fff 100%)',
      '--app-button-text': '#fff7fb',
      '--login-character-1': '#ff8dc3',
      '--login-character-2': '#7b8cff',
      '--login-character-3': '#ffc3de'
    }
  },
  {
    id: 'ice',
    name: 'Ice Console',
    description: '更明亮、偏冰蓝的控制台风格主题。',
    preview: ['#7ee7ff', '#70b8ff', '#edf9ff'],
    vars: {
      '--cyber-bg-1': '#eaf8ff',
      '--cyber-bg-2': '#d7efff',
      '--cyber-panel': 'rgba(255, 255, 255, 0.74)',
      '--cyber-border': 'rgba(112, 184, 255, 0.24)',
      '--cyber-text': '#18314b',
      '--cyber-subtext': '#5f7e99',
      '--cyber-cyan': '#34c6f3',
      '--cyber-pink': '#70b8ff',
      '--app-bg-glow-left': 'rgba(126, 231, 255, 0.24)',
      '--app-bg-glow-right': 'rgba(112, 184, 255, 0.16)',
      '--app-shell-bg': 'linear-gradient(180deg, #edf9ff 0%, #d7efff 100%)',
      '--app-header-bg': 'rgba(255, 255, 255, 0.82)',
      '--app-header-border': 'rgba(112, 184, 255, 0.2)',
      '--app-surface': 'rgba(255, 255, 255, 0.78)',
      '--app-surface-strong': 'rgba(247, 253, 255, 0.92)',
      '--app-surface-soft': 'rgba(52, 198, 243, 0.08)',
      '--app-surface-soft-alt': 'rgba(112, 184, 255, 0.1)',
      '--app-text-main': '#18314b',
      '--app-text-strong': '#0e2439',
      '--app-text-muted': '#4d6a83',
      '--app-text-soft': '#6f8aa2',
      '--app-accent': '#34c6f3',
      '--app-accent-strong': '#0aa7d7',
      '--app-accent-soft': 'rgba(52, 198, 243, 0.12)',
      '--app-accent-alt': '#70b8ff',
      '--app-accent-alt-strong': '#3d90e8',
      '--app-accent-alt-soft': 'rgba(112, 184, 255, 0.12)',
      '--app-shadow-soft': '0 8px 22px rgba(61, 144, 232, 0.08)',
      '--app-shadow-strong': '0 16px 34px rgba(61, 144, 232, 0.08)',
      '--app-button-primary': 'linear-gradient(90deg, #29c0ef 0%, #6ca9ff 100%)',
      '--app-button-text': '#ffffff',
      '--login-character-1': '#70dfff',
      '--login-character-2': '#70b8ff',
      '--login-character-3': '#b8efff'
    }
  }
])

export const themeMap = Object.fromEntries(themeOptions.map((theme) => [theme.id, theme]))

export const densityOptions = localizeData([
  {
    id: 'compact',
    name: '紧凑',
    description: '更节省空间，适合信息密度高的布局。',
    vars: {
      '--app-page-padding': '16px',
      '--app-page-gap': '12px',
      '--app-card-padding': '16px'
    }
  },
  {
    id: 'balanced',
    name: '均衡',
    description: '默认布局密度。',
    vars: {
      '--app-page-padding': '24px',
      '--app-page-gap': '18px',
      '--app-card-padding': '20px'
    }
  },
  {
    id: 'spacious',
    name: '舒展',
    description: '留白更多，阅读压力更低。',
    vars: {
      '--app-page-padding': '32px',
      '--app-page-gap': '24px',
      '--app-card-padding': '24px'
    }
  }
])

export const surfaceStyleOptions = localizeData([
  {
    id: 'glass',
    name: '玻璃',
    description: '柔和发光和半透明面板。',
    vars: {
      '--app-card-backdrop': 'blur(14px)',
      '--app-card-outline-width': '1px',
      '--app-card-shadow': '0 18px 40px rgba(0, 0, 0, 0.18)'
    }
  },
  {
    id: 'solid',
    name: '实体',
    description: '更厚重、更稳定的块面风格。',
    vars: {
      '--app-card-backdrop': 'blur(0px)',
      '--app-card-outline-width': '1px',
      '--app-card-shadow': '0 12px 28px rgba(0, 0, 0, 0.14)'
    }
  },
  {
    id: 'outline',
    name: '线框',
    description: '更轻的阴影，更强调边框轮廓。',
    vars: {
      '--app-card-backdrop': 'blur(6px)',
      '--app-card-outline-width': '2px',
      '--app-card-shadow': '0 0 0 rgba(0, 0, 0, 0)'
    }
  }
])

export const cornerStyleOptions = localizeData([
  {
    id: 'sharp',
    name: '利落',
    description: '较小圆角，视觉更硬朗。',
    vars: {
      '--app-radius-sm': '6px',
      '--app-radius-md': '10px',
      '--app-radius-lg': '14px'
    }
  },
  {
    id: 'soft',
    name: '柔和',
    description: '中等圆角，兼顾稳重和亲和。',
    vars: {
      '--app-radius-sm': '10px',
      '--app-radius-md': '16px',
      '--app-radius-lg': '22px'
    }
  },
  {
    id: 'rounded',
    name: '圆润',
    description: '更明显的圆角，组件感更强。',
    vars: {
      '--app-radius-sm': '14px',
      '--app-radius-md': '20px',
      '--app-radius-lg': '28px'
    }
  }
])

export const fontScaleOptions = localizeData([
  {
    id: 'compact',
    name: '小',
    description: '更紧凑的文字比例。',
    vars: {
      '--app-font-scale': '0.94'
    }
  },
  {
    id: 'normal',
    name: '中',
    description: '默认字号比例。',
    vars: {
      '--app-font-scale': '1'
    }
  },
  {
    id: 'large',
    name: '大',
    description: '更适合远距离或大屏展示。',
    vars: {
      '--app-font-scale': '1.08'
    }
  }
])

export const densityMap = Object.fromEntries(densityOptions.map((item) => [item.id, item]))
export const surfaceStyleMap = Object.fromEntries(surfaceStyleOptions.map((item) => [item.id, item]))
export const cornerStyleMap = Object.fromEntries(cornerStyleOptions.map((item) => [item.id, item]))
export const fontScaleMap = Object.fromEntries(fontScaleOptions.map((item) => [item.id, item]))

export const topLevelMenuDefinitions = localizeData({
  appearance: { id: 'appearance', type: 'item', label: '个性化样式', icon: 'Setting', path: '/appearance', activePaths: ['/appearance'] },
  changelog: { id: 'changelog', type: 'item', label: '更新日志', icon: 'Document', path: '/changelog', activePaths: ['/changelog'] },
  research: { id: 'research', type: 'item', label: '科研学习', icon: 'Reading', path: '/research', activePaths: ['/research'] },
  media: { id: 'media', type: 'submenu', label: 'Media Hub', icon: 'Location' },
  tools: { id: 'tools', type: 'submenu', label: 'Tools', icon: 'IconMenu' },
  entertainment: { id: 'entertainment', type: 'submenu', label: 'Entertainment', icon: 'EditPen' },
  plugins: { id: 'plugins', type: 'item', label: 'Plugins', icon: 'Setting', path: '/plugins', activePaths: ['/plugins'] },
  chat: { id: 'chat', type: 'item', label: 'Chat', icon: 'Document', path: '/chat', activePaths: ['/chat'] },
  navigator: { id: 'navigator', type: 'item', label: 'Navigator', icon: 'Setting', path: '/navigator', activePaths: ['/navigator'] },
  appLauncher: { id: 'appLauncher', type: 'item', label: 'App Launcher', icon: 'Setting', path: '/appLauncher', activePaths: ['/appLauncher'] },
  blog: { id: 'blog', type: 'item', label: 'Blog', icon: 'Document', path: '/getDocument', activePaths: ['/getDocument', '/documentDetail'] },
  guide: { id: 'guide', type: 'item', label: 'Guide', icon: 'Setting', path: '/guide', activePaths: ['/guide'] },
  feedback: { id: 'feedback', type: 'item', label: 'Feedback', icon: 'Document', path: '/feedback', activePaths: ['/feedback'] },
  author: { id: 'author', type: 'item', label: 'Author', icon: 'User', path: '/author', activePaths: ['/author'] },
  siteSettings: { id: 'siteSettings', type: 'item', label: 'Site Settings', icon: 'Setting', path: '/siteSettings', activePaths: ['/siteSettings'] },
  systemMonitor: { id: 'systemMonitor', type: 'item', label: '系统监控', icon: 'Monitor', path: '/systemMonitor', activePaths: ['/systemMonitor'] }
})

export const submenuDefinitions = localizeData({
  entertainment: {
    calligraphy: { id: 'calligraphy', label: '书法学习', path: '/calligraphy', activePaths: ['/calligraphy'] },
    sealCarving: { id: 'sealCarving', label: '篆刻学习', path: '/sealCarving', activePaths: ['/sealCarving'] }
  },
  media: {
    ebooks: { id: 'ebooks', label: '电子书', path: '/ebooks', activePaths: ['/ebooks'] },
    video: { id: 'video', label: 'Video', path: '/video', activePaths: ['/video'] },
    document: { id: 'document', label: 'Document', path: '/document', activePaths: ['/document'] },
    music: { id: 'music', label: 'Music', path: '/music', activePaths: ['/music'] },
    transfer: { id: 'transfer', label: 'Transfer', path: '/transfer', activePaths: ['/transfer'] },
    todoList: { id: 'todoList', label: 'To Do List', path: '/todoList', activePaths: ['/todoList'] }
  },
  tools: {
    terminal: { id: 'terminal', label: '服务器终端', path: '/terminal', activePaths: ['/terminal'] },
    agent: { id: 'agent', label: 'Agent', path: '/agent', activePaths: ['/agent'] },
    qiMen: { id: 'qiMen', label: 'QiMenDunJia', path: '/qiMen', activePaths: ['/qiMen'] },
    timer: { id: 'timer', label: 'Timer', path: '/timer', activePaths: ['/timer'] },
    calculator: { id: 'calculator', label: 'Calculator', path: '/calculator', activePaths: ['/calculator'] },
    decision: { id: 'decision', label: 'Decision Helper', path: '/decision', activePaths: ['/decision'] },
    email: { id: 'email', label: 'Email', path: '/email', activePaths: ['/email'] },
    timetable: { id: 'timetable', label: '课表', path: '/timetable', activePaths: ['/timetable'] }
  }
})

export const defaultTopLevelOrder = ['media', 'tools', 'research', 'entertainment', 'plugins', 'chat', 'navigator', 'appLauncher', 'blog', 'changelog', 'guide', 'feedback', 'author', 'appearance', 'siteSettings', 'systemMonitor']

export const defaultSubmenuOrders = {
  entertainment: ['calligraphy', 'sealCarving'],
  media: ['video', 'document', 'music', 'ebooks', 'transfer', 'todoList'],
  tools: ['agent', 'qiMen', 'timer', 'calculator', 'decision', 'email', 'timetable', 'terminal']
}

export const defaultWebsiteSettings = {
  siteTitle: 'Raspberrypi Console',
  loginTitle: '欢迎回来',
  loginSlogan: '快速进入你的个人聚合空间',
  theme: 'cyber',
  density: 'balanced',
  surfaceStyle: 'glass',
  cornerStyle: 'soft',
  fontScale: 'normal',
  showPetals: true,
  topLevelOrder: defaultTopLevelOrder,
  submenuOrders: defaultSubmenuOrders
}

export const normalizeOrder = (order, availableIds, defaultOrder = null) => {
  const input = Array.isArray(order) ? order : []
  const clean = []
  for (const id of input) {
    if (availableIds.includes(id) && !clean.includes(id)) clean.push(id)
  }
  // 新增的 ID 按默认顺序插入到最接近的位置，而不是全部放末尾
  const missing = availableIds.filter(id => !clean.includes(id))
  if (missing.length) {
    const ref = defaultOrder || availableIds
    const sortedMissing = missing.sort((a, b) => ref.indexOf(a) - ref.indexOf(b))
    for (const id of sortedMissing) {
      const idealIdx = ref.indexOf(id)
      // 找到 clean 中第一个在 ref 中位置大于 idealIdx 的项，插入到它前面
      let pos = clean.length
      for (let i = 0; i < clean.length; i++) {
        if (ref.indexOf(clean[i]) > idealIdx) {
          pos = i
          break
        }
      }
      clean.splice(pos, 0, id)
    }
  }
  return clean
}

export const getOrderedSubmenuItems = (groupId, order) => {
  const defs = submenuDefinitions[groupId] || {}
  return normalizeOrder(order, Object.keys(defs), defaultSubmenuOrders[groupId]).map((id) => defs[id])
}

export const getOrderedTopLevelMenu = (topLevelOrder, submenuOrders) => {
  return normalizeOrder(topLevelOrder, Object.keys(topLevelMenuDefinitions)).map((id) => {
    const item = topLevelMenuDefinitions[id]
    if (item.type !== 'submenu') return item
    return {
      ...item,
      items: getOrderedSubmenuItems(id, submenuOrders?.[id])
    }
  })
}
