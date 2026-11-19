export const sealCharacters = (text) => Array.from(String(text || '').replace(/\s/gu, '')).slice(0, 4)

export function sealPositions(count, layout = 'vertical') {
  if (count <= 1) return [[300, 300]]
  if (layout === 'horizontal') return Array.from({ length: count }, (_, i) => [90 + (i + 0.5) * 420 / count, 300])
  if (count === 2) return [[300, 190], [300, 410]]
  if (count === 3) return [[410, 190], [410, 410], [190, 300]]
  return [[410, 190], [410, 410], [190, 190], [190, 410]]
}

export function cleanStrokes(value) {
  if (!Array.isArray(value)) return []
  return value.slice(-300).filter(s => s && Array.isArray(s.points)).map(s => ({
    width: Math.max(1, Math.min(30, Number(s.width) || 8)),
    points: s.points.filter(p => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite)).slice(0, 2000)
      .map(([x, y, pressure = 0.5]) => [Math.max(0, Math.min(600, x)), Math.max(0, Math.min(600, y)), Math.max(0.1, Math.min(1, pressure))])
  })).filter(s => s.points.length)
}

export function cleanNotebook(raw, ids) {
  const data = raw && typeof raw === 'object' ? raw : {}
  const seal = data.seal || {}
  return {
    completed: [...new Set(Array.isArray(data.completed) ? data.completed.filter(id => ids.includes(id)) : [])],
    lesson: ids.includes(data.lesson) ? data.lesson : ids[0],
    notes: typeof data.notes === 'string' ? data.notes.slice(0, 4000) : '',
    character: Array.from(String(data.character || '永'))[0] || '永',
    grid: ['rice', 'field', 'nine', 'none'].includes(data.grid) ? data.grid : 'rice',
    width: Math.max(1, Math.min(30, Number(data.width) || 8)),
    guide: data.guide !== false,
    strokes: cleanStrokes(data.strokes),
    seal: {
      text: sealCharacters(seal.text || '宁静致远').join(''),
      kind: seal.kind === 'white' ? 'white' : 'red',
      shape: seal.shape === 'circle' ? 'circle' : 'square',
      layout: seal.layout === 'horizontal' ? 'horizontal' : 'vertical',
      fontSize: Math.max(70, Math.min(240, Number(seal.fontSize) || 170)),
      border: Math.max(0, Math.min(24, Number.isFinite(Number(seal.border)) && seal.border != null ? Number(seal.border) : 10)),
      mirror: seal.mirror === true
    }
  }
}

export function drawSeal(canvas, options) {
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.scale(canvas.width / 600, canvas.height / 600)
  ctx.fillStyle = '#fffaf0'
  ctx.fillRect(0, 0, 600, 600)
  if (options.mirror) { ctx.translate(600, 0); ctx.scale(-1, 1) }
  const path = () => {
    ctx.beginPath()
    if (options.shape === 'circle') ctx.arc(300, 300, 266, 0, Math.PI * 2)
    else ctx.rect(34, 34, 532, 532)
  }
  const red = '#b52b29'
  if (options.kind === 'white') { path(); ctx.fillStyle = red; ctx.fill() }
  if (options.border > 0) { path(); ctx.lineWidth = options.border; ctx.strokeStyle = red; ctx.stroke() }
  ctx.save()
  path(); ctx.clip()
  ctx.fillStyle = options.kind === 'white' ? '#fffaf0' : red
  const chars = sealCharacters(options.text)
  const positions = sealPositions(chars.length, options.layout)
  const maxSize = options.layout === 'horizontal' ? Math.min(options.fontSize, 420 / Math.max(1, chars.length)) : options.fontSize
  ctx.font = `${maxSize}px KaiTi, STKaiti, "Noto Serif CJK SC", serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  chars.forEach((char, i) => ctx.fillText(char, ...positions[i], maxSize * 1.15))
  ctx.restore(); ctx.restore()
}

export function downloadCanvas(canvas, filename) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (!blob) { reject(new Error('无法导出图片，请重试。')); return }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = filename; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    resolve()
  }, 'image/png'))
}
