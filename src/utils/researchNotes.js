export function researchMarkdown(record, fields, translate = value => value) {
  const lines = [`# ${record.title}`, '', `${translate('记录状态')}: ${translate(({ todo: '待开始', doing: '进行中', done: '已完成' })[record.status] || record.status)}`]
  if (record.due_date) lines.push(`${translate('截止日期')}: ${record.due_date}`)
  for (const [key, label] of fields) lines.push('', `## ${translate(label)}`, '', record.fields?.[key] || '')
  return lines.join('\n') + '\n'
}
export function noteFilename(title) { return (String(title).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').slice(0, 90).trim() || 'research-note') + '.md' }
