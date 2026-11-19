<template>
  <div class="practice-area">
    <canvas ref="canvas" width="1200" height="1200" :aria-label="$t(&quot;书法手写练习板，支持鼠标、触控和触控笔&quot;)"
      @pointerdown="start" @pointermove="move" @pointerup="finish" @pointercancel="finish" @lostpointercapture="finish" />
    <div class="drawing-actions">
      <button type="button" :disabled="!modelValue.length" @click="undo">{{ $t("撤销") }}</button>
      <button type="button" :disabled="!redoStack.length" @click="redo">{{ $t("重做") }}</button>
      <button type="button" :disabled="!modelValue.length" @click="clear">{{ $t("清空练习") }}</button>
      <button type="button" @click="exportImage">{{ $t("导出 PNG") }}</button>
    </div>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { downloadCanvas } from '@/utils/artsStudio'
const props = defineProps({ modelValue: { type: Array, default: () => [] }, grid: String, character: String, guide: Boolean, width: Number })
const emit = defineEmits(['update:modelValue', 'error'])
const canvas = ref(null)
const redoStack = ref([])
let current = null, pointer = null, frame = null
function drawStroke(ctx, stroke) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#24211e'; ctx.fillStyle = '#24211e'
  const points = stroke.points
  if (points.length === 1) {
    ctx.beginPath(); ctx.arc(points[0][0], points[0][1], stroke.width * points[0][2] / 2, 0, Math.PI * 2); ctx.fill()
  }
  for (let i = 1; i < points.length; i++) {
    ctx.lineWidth = stroke.width * (0.4 + (points[i][2] + points[i - 1][2]) / 2)
    ctx.beginPath(); ctx.moveTo(...points[i - 1].slice(0, 2)); ctx.lineTo(...points[i].slice(0, 2)); ctx.stroke()
  }
}
function render() {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, 600, 600)
  ctx.strokeStyle = '#c985744d'; ctx.lineWidth = 1
  ctx.strokeRect(20, 20, 560, 560)
  const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke() }
  ctx.setLineDash([7, 7])
  if (props.grid === 'rice' || props.grid === 'field') { line(300, 20, 300, 580); line(20, 300, 580, 300) }
  if (props.grid === 'rice') { line(20, 20, 580, 580); line(580, 20, 20, 580) }
  if (props.grid === 'nine') for (const p of [20 + 560 / 3, 20 + 1120 / 3]) { line(p, 20, p, 580); line(20, p, 580, p) }
  ctx.setLineDash([])
  if (props.guide && props.character) {
    ctx.fillStyle = '#51433626'; ctx.font = '420px KaiTi, STKaiti, "Noto Serif CJK SC", serif'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(props.character, 300, 312, 520)
  }
  props.modelValue.forEach(stroke => drawStroke(ctx, stroke))
  if (current) drawStroke(ctx, current)
}
function schedule() { if (!frame) frame = requestAnimationFrame(() => { frame = null; render() }) }
function point(event) {
  const rect = canvas.value.getBoundingClientRect()
  const round = n => Math.round(Math.max(0, Math.min(600, n)) * 10) / 10
  return [round((event.clientX - rect.left) / rect.width * 600), round((event.clientY - rect.top) / rect.height * 600), event.pointerType === 'pen' ? Math.max(0.1, event.pressure || 0.5) : 0.5]
}
function start(event) {
  if (pointer !== null || event.button !== 0) return
  event.preventDefault()
  pointer = event.pointerId; current = { width: props.width || 8, points: [point(event)] }
  canvas.value.setPointerCapture(pointer); schedule()
}
function move(event) {
  if (!current || event.pointerId !== pointer) return
  event.preventDefault()
  const p = point(event), previous = current.points.at(-1)
  if (Math.hypot(p[0] - previous[0], p[1] - previous[1]) >= 0.8 && current.points.length < 2000) current.points.push(p)
  schedule()
}
function finish(event) {
  if (!current || (event && event.pointerId !== pointer)) return
  const stroke = current
  current = null; pointer = null; redoStack.value = []
  emit('update:modelValue', [...props.modelValue, stroke].slice(-300)); schedule()
}
function undo() { finish(); if (!props.modelValue.length) return; redoStack.value.push(props.modelValue.at(-1)); emit('update:modelValue', props.modelValue.slice(0, -1)) }
function redo() { if (!redoStack.value.length) return; emit('update:modelValue', [...props.modelValue, redoStack.value.pop()]) }
function clear() { current = null; pointer = null; redoStack.value = []; emit('update:modelValue', []); schedule() }
async function exportImage() {
  finish(); render()
  try { await downloadCanvas(canvas.value, uiText("书法练习-{0}.png", [props.character || uiText("自由练习")])) } catch (error) { emit('error', error.message) }
}
watch(() => [props.modelValue, props.grid, props.character, props.guide, props.width], schedule, { deep: true, flush: 'post' })
onMounted(render)
onBeforeUnmount(() => { finish(); if (frame) cancelAnimationFrame(frame) })
</script>

<style scoped>
canvas { width: 100%; height: auto; display: block; aspect-ratio: 1; touch-action: none; border-radius: 8px; cursor: crosshair; }
.practice-area { width: 100%; max-width: 560px; margin: auto; }
.drawing-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
button { border: 1px solid var(--app-header-border); color: var(--app-text-main); background: var(--app-surface-soft); border-radius: 8px; padding: 8px 12px; cursor: pointer; }
button:disabled { opacity: .4; cursor: default; }
button:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 2px; }
</style>
