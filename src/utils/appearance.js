import { themeMap, densityMap, surfaceStyleMap, cornerStyleMap, fontScaleMap, defaultWebsiteSettings } from './siteSettings.js'

const color = value => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value.toLowerCase() : ''
export function normalizeAppearance(value = {}) {
  return {
    theme: Object.hasOwn(themeMap, value.theme) ? value.theme : defaultWebsiteSettings.theme,
    density: Object.hasOwn(densityMap, value.density) ? value.density : defaultWebsiteSettings.density,
    surface_style: Object.hasOwn(surfaceStyleMap, value.surface_style) ? value.surface_style : defaultWebsiteSettings.surfaceStyle,
    corner_style: Object.hasOwn(cornerStyleMap, value.corner_style) ? value.corner_style : defaultWebsiteSettings.cornerStyle,
    font_scale: Object.hasOwn(fontScaleMap, value.font_scale) ? value.font_scale : defaultWebsiteSettings.fontScale,
    show_petals: typeof value.show_petals === 'boolean' ? value.show_petals : defaultWebsiteSettings.showPetals,
    accent_color: color(value.accent_color), background_color: color(value.background_color), text_color: color(value.text_color),
  }
}

export function selectAppearanceTheme(value, themeId) {
  return normalizeAppearance({ ...value, theme: themeId, accent_color: '', background_color: '', text_color: '' })
}

export function appearancePalette(value) {
  const { theme, accent_color, background_color, text_color } = normalizeAppearance(value)
  return { theme, accent_color, background_color, text_color }
}
export function sameAppearancePalette(first, second) {
  return JSON.stringify(appearancePalette(first)) === JSON.stringify(appearancePalette(second))
}
export function selectSavedAppearanceTheme(value, palette) {
  return normalizeAppearance({ ...value, ...appearancePalette(palette) })
}

function rgb(hex) { return [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16)) }
function rgba(hex, alpha) { return `rgba(${rgb(hex).join(', ')}, ${alpha})` }
function readableText(hex) {
  const [r, g, b] = rgb(hex).map(value => { const s = value / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4 })
  return .2126 * r + .7152 * g + .0722 * b > .179 ? '#101820' : '#f7f9fc'
}
export function appearanceVars(value) {
  const settings = normalizeAppearance(value)
  const vars = { ...themeMap[settings.theme].vars, ...densityMap[settings.density].vars, ...surfaceStyleMap[settings.surface_style].vars, ...cornerStyleMap[settings.corner_style].vars, ...fontScaleMap[settings.font_scale].vars }
  const accent = settings.accent_color, background = settings.background_color
  if (background) Object.assign(vars, {
    '--cyber-bg-1': background, '--cyber-bg-2': background, '--cyber-panel': rgba(background, .96),
    '--app-shell-bg': background, '--app-header-bg': rgba(background, .98),
    '--app-surface': rgba(background, .94), '--app-surface-strong': background,
  })
  const text = settings.text_color || (background ? readableText(background) : '')
  if (text) Object.assign(vars, {
    '--cyber-text': text, '--cyber-subtext': rgba(text, .75), '--app-text-main': text, '--app-text-strong': text,
    '--app-text-muted': rgba(text, .75), '--app-text-soft': rgba(text, .8),
  })
  if (accent) Object.assign(vars, {
    '--cyber-cyan': accent, '--cyber-border': rgba(accent, .3), '--app-accent': accent, '--app-accent-strong': accent,
    '--app-accent-soft': rgba(accent, .14), '--app-surface-soft': rgba(accent, .08),
    '--app-bg-glow-left': rgba(accent, .07), '--app-header-border': rgba(accent, .25),
    '--app-button-primary': accent, '--app-button-text': readableText(accent),
  })
  const primary = vars['--app-accent'], scale = Number(vars['--app-font-scale'])
  const secondary = vars['--app-accent-alt']
  const canvasInk = readableText(vars['--cyber-bg-1'])
  Object.assign(vars, {
    '--app-canvas-ink': canvasInk,
    '--app-canvas-grid': rgba(canvasInk, .045),
    '--app-canvas-glow': rgba(primary, .18),
    '--app-canvas-glow-alt': rgba(secondary, .13),
    '--app-canvas-bg': [
      `radial-gradient(ellipse at 8% 10%, ${rgba(primary, .16)} 0%, transparent 48%)`,
      `radial-gradient(ellipse at 92% 24%, ${rgba(secondary, .13)} 0%, transparent 44%)`,
      `radial-gradient(ellipse at 48% 100%, ${rgba(primary, .09)} 0%, transparent 52%)`,
      vars['--app-shell-bg'],
    ].join(', '),
  })
  const fontSize = size => `${Math.round(size * scale * 100) / 100}px`
  Object.assign(vars, {
    '--el-color-primary': primary, '--el-color-primary-dark-2': primary,
    '--el-bg-color': vars['--app-surface-strong'], '--el-bg-color-page': vars['--cyber-bg-1'], '--el-bg-color-overlay': vars['--app-surface-strong'],
    '--el-text-color-primary': vars['--app-text-main'], '--el-text-color-regular': vars['--app-text-main'],
    '--el-text-color-secondary': vars['--app-text-muted'], '--el-text-color-placeholder': vars['--app-text-muted'],
    '--el-border-color': vars['--app-header-border'], '--el-border-color-light': vars['--app-header-border'], '--el-fill-color-light': vars['--app-surface-soft'],
    '--el-font-size-base': fontSize(14), '--el-font-size-small': fontSize(13), '--el-font-size-large': fontSize(18),
    '--el-border-radius-base': vars['--app-radius-sm'],
  })
  for (const shade of [3, 5, 7, 8, 9]) vars[`--el-color-primary-light-${shade}`] = rgba(primary, 1 - shade / 10)
  return vars
}
