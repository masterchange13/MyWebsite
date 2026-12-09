<template>
  <section class="admin-records">
    <header class="records-heading"><div><span>{{ $t('数据管理') }}</span><h1>{{ $t(schema.title || sectionTitle) }}</h1><p>{{ $t('共 {0} 条记录', [total]) }}</p></div><el-button v-if="schema.can_create" type="primary" @click="openCreate">＋ {{ $t('新建记录') }}</el-button></header>
    <form class="records-toolbar" @submit.prevent="search"><el-input v-model="query" :placeholder="$t('搜索名称、作者或内容')" :aria-label="$t('搜索记录')" clearable /><el-button native-type="submit">{{ $t('搜索') }}</el-button><el-button @click="load">{{ $t('刷新') }}</el-button></form>
    <el-alert v-if="error" class="record-error" :title="error" type="error" :closable="false" show-icon />
    <div class="table-surface" :aria-busy="loading"><el-table :data="rows" v-loading="loading" row-key="id" :empty-text="$t('暂无记录')" style="width:100%">
      <el-table-column v-for="column in schema.columns" :key="column.key" :prop="column.key" :label="$t(column.label)" :min-width="column.key === 'id' ? 75 : 150" show-overflow-tooltip><template #default="scope"><span :class="{ 'cell-flag': typeof scope.row[column.key] === 'boolean' }">{{ resource === 'plugins' && column.key === 'name' && scope.row.is_builtin ? $t(scope.row.name) : cell(scope.row[column.key], column.key) }}</span></template></el-table-column>
      <el-table-column v-if="schema.can_edit" :label="$t('操作')" fixed="right" width="155"><template #default="scope"><el-button link type="primary" :disabled="saving || loadingEditor" @click="openEdit(scope.row)">{{ $t('编辑') }}</el-button><el-button v-if="scope.row.can_delete" link type="danger" :disabled="saving || loadingEditor" @click="remove(scope.row)">{{ $t('删除') }}</el-button></template></el-table-column>
    </el-table></div>
    <el-pagination class="records-pagination" background layout="prev, pager, next, total" :total="total" :page-size="20" :current-page="page" @current-change="changePage" />
    <el-dialog v-model="editorOpen" :title="$t(editingId ? '编辑记录' : '新建记录')" width="min(680px, 94vw)" :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving" :before-close="beforeClose">
      <form class="record-form" @submit.prevent="save">
        <p v-if="resource === 'users'" class="form-note">{{ $t('密码留空表示不修改；重置后该用户需要重新登录。') }}</p>
        <p v-if="resource === 'releases'" class="form-note">{{ $t('每次功能变更新增一条记录；发布前请填写中英文说明。取消已发布可撤回展示，记录继续保留。') }}</p>
        <p v-if="resource === 'plugins' && form.is_builtin" class="form-note">{{ $t('内置工具地址固定，摄像头和终端必须保留高级用户权限。') }}</p>
        <label v-for="field in schema.fields" :key="field.key"><span>{{ $t(field.label) }}<small v-if="field.required"> *</small></span>
          <input v-if="field.type === 'boolean'" v-model="form[field.key]" type="checkbox" :disabled="saving || protectedField(field)" />
          <select v-else-if="field.type === 'select'" v-model="form[field.key]" :disabled="saving"><option v-for="choice in field.choices" :key="choice[0]" :value="choice[0]">{{ $t(choice[1]) }}</option></select>
          <textarea v-else-if="field.type === 'textarea'" v-model="form[field.key]" :rows="field.key === 'content' ? 10 : 5" :required="field.required" :maxlength="field.max_length" :disabled="saving" />
          <input v-else v-model="form[field.key]" :type="['password', 'email', 'date'].includes(field.type) ? field.type : 'text'" :required="field.required || (field.type === 'password' && !editingId)" :maxlength="field.max_length" :minlength="field.type === 'password' ? 8 : undefined" :disabled="saving || (editingId && field.create_only) || protectedField(field)" :autocomplete="field.type === 'password' ? 'new-password' : 'off'" />
        </label>
        <div v-if="resource === 'feedback'" class="feedback-original"><h3>{{ $t('原始反馈') }}</h3><p>{{ form.content }}</p><small>{{ form.contact }}</small></div>
        <p v-if="formError" role="alert" class="form-error">{{ formError }}</p>
        <div class="record-form-actions"><el-button :disabled="saving" @click="editorOpen = false">{{ $t('取消') }}</el-button><el-button native-type="submit" type="primary" :loading="saving">{{ $t('保存到数据库') }}</el-button></div>
      </form>
    </el-dialog>
  </section>
</template>
<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { managementApi } from '@/api/managementApi'
import { getErrorMessage } from '@/utils/requestError'
import { managementSections, editablePayload } from '@/utils/management'
import { formatDate, t } from '@/i18n'
const route = useRoute(), resource = computed(() => String(route.params.resource || 'users'))
const sectionTitle = computed(() => managementSections.find(section => section.path === `/manage/${resource.value}`)?.label || '')
const schema = ref({ columns: [], fields: [], can_create: false, can_edit: false }), rows = ref([]), total = ref(0), page = ref(1), query = ref('')
const error = ref(''), loading = ref(false), editorOpen = ref(false), editingId = ref(null), form = ref({}), formError = ref(''), saving = ref(false), loadingEditor = ref(false)
let controller, sequence = 0, editSequence = 0, disposed = false
async function load() {
  controller?.abort(); controller = new AbortController()
  const current = ++sequence
  loading.value = true; error.value = ''; rows.value = []
  try {
    const response = await managementApi.list(resource.value, { page: page.value, q: query.value }, controller.signal)
    if (disposed || current !== sequence) return
    rows.value = response.data.items; total.value = response.data.total; schema.value = response.data.schema
  } catch (exception) { if (!disposed && current === sequence && exception.code !== 'ERR_CANCELED') error.value = getErrorMessage(exception) }
  finally { if (!disposed && current === sequence) loading.value = false }
}
function search() { page.value = 1; load() }
function changePage(value) { page.value = value; load() }
function openCreate() {
  editingId.value = null; formError.value = ''
  form.value = Object.fromEntries(schema.value.fields.map(field => [field.key, field.type === 'boolean' ? field.key === 'is_public' : field.type === 'select' ? field.choices[0]?.[0] || '' : '']))
  editorOpen.value = true
}
async function openEdit(row) {
  const active = resource.value, current = ++editSequence
  loadingEditor.value = true; formError.value = ''
  try {
    const response = await managementApi.detail(active, row.id)
    if (disposed || active !== resource.value || current !== editSequence) return
    schema.value = response.data.schema; editingId.value = row.id; form.value = { ...response.data.item, new_password: '' }; editorOpen.value = true
  } catch (exception) { if (current === editSequence) error.value = getErrorMessage(exception) }
  finally { if (current === editSequence) loadingEditor.value = false }
}
function protectedField(field) {
  return resource.value === 'plugins' && form.value.is_builtin && (field.key === 'target' || (field.key === 'requires_advanced' && ['/video', '/terminal'].includes(form.value.target)))
}
function beforeClose(done) { if (!saving.value) done() }
async function save() {
  if (saving.value) return
  saving.value = true; formError.value = ''
  try {
    const payload = editablePayload(schema.value, form.value, !!editingId.value)
    if (editingId.value) await managementApi.update(resource.value, editingId.value, payload)
    else await managementApi.create(resource.value, payload)
    ElMessage.success(t('记录已保存。')); editorOpen.value = false; await load()
  } catch (exception) { formError.value = getErrorMessage(exception) }
  finally { saving.value = false }
}
async function remove(row) {
  const active = resource.value
  try {
    await ElMessageBox.confirm(t('将永久删除“{0}”。文章的关联评论或插件的安装记录也会删除。', [row.title || row.name || row.id]), t('删除确认'), { type: 'warning', confirmButtonText: t('确定删除'), cancelButtonText: t('取消') })
    if (disposed || active !== resource.value) return
    saving.value = true
    await managementApi.remove(active, row.id)
    ElMessage.success(t('记录已删除。'))
    if (rows.value.length === 1 && page.value > 1) page.value--
    await load()
  } catch (exception) { if (!['cancel', 'close'].includes(exception)) error.value = getErrorMessage(exception) }
  finally { saving.value = false }
}
const labels = { users: '用户管理', plugins: '插件管理', documents: '文章管理', comments: '评论管理', feedback: '反馈管理', settings: '网站配置', session: '管理会话', login: '登录', create: '创建', update: '更新', delete: '删除', new: '新提交', processing: '处理中', done: '已完成', password_changed: '密码已修改', username: '用户名', email: '邮箱', language: '语言', is_advanced: '高级用户', title: '标题', content: '内容', is_public: '公开', name: '插件名称', description: '功能介绍', category: '分类', target: '工具地址', is_published: '已发布', requires_advanced: '高级用户工具', status: '处理状态', reply: '回复', productivity: '效率工具', traditional: '传统文化', learning: '学习', media: '媒体', other: '其他' }
function cell(value, key) {
  if (key === 'kind') return t(({ added: '新增', improved: '优化', fixed: '修复', security: '安全' })[value] || value)
  if (key === 'resource' && value === 'releases') return t('更新日志管理')
  if (typeof value === 'boolean') return t(value ? '是' : '否')
  if (Array.isArray(value)) return value.map(item => t(({ version: '版本号', release_date: '变更日期', kind: '变更类型', title_en: '英文标题', content_en: '英文变更内容' })[item] || labels[item] || item)).join(', ')
  if (key.endsWith('_time') || key.endsWith('_at')) return formatDate(value)
  if (key === 'language') return t(value === 'en' ? 'English' : '简体中文')
  if (['action', 'resource', 'status', 'category'].includes(key)) return t(labels[value] || value)
  return value ?? '—'
}
watch(resource, () => { editSequence++; loadingEditor.value = false; editorOpen.value = false; query.value = ''; page.value = 1; schema.value = { columns: [], fields: [] }; load() }, { immediate: true })
onBeforeUnmount(() => { disposed = true; sequence++; editSequence++; controller?.abort() })
</script>
<style scoped>
.records-heading { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 24px; } .records-heading span { font-size: 12px; color: var(--app-accent); } h1 { font-size: 27px; margin: 12px 0; } .records-heading p { color: var(--app-text-muted); font-size: 13px; margin: 0; } .records-toolbar { display: flex; gap: 12px; margin-bottom: 18px; } .records-toolbar .el-input { max-width: 380px; } .table-surface { border: 1px solid var(--app-header-border); border-radius: 12px; overflow: hidden; background: var(--app-surface); } .table-surface :deep(.el-table) { --el-table-bg-color: transparent; --el-table-tr-bg-color: transparent; --el-table-header-bg-color: var(--app-surface-soft); --el-table-text-color: var(--app-text-main); --el-table-header-text-color: var(--app-text-muted); --el-table-border-color: var(--app-header-border); --el-table-row-hover-bg-color: var(--app-surface-soft); --el-fill-color-light: var(--app-surface-soft); } .table-surface :deep(.el-table__cell) { padding: 16px 0; } .records-pagination { margin-top: 22px; max-width: 100%; overflow: auto; } .record-error { margin-bottom: 18px; } .cell-flag { color: var(--app-accent); }
.record-form { display: grid; gap: 19px; } .record-form label { display: grid; gap: 8px; font-size: 14px; } .record-form small { color: var(--app-text-muted); } input:not([type=checkbox]), select, textarea { width: 100%; box-sizing: border-box; background: var(--app-surface-strong); color: var(--app-text-main); padding: 10px 12px; border: 1px solid var(--app-header-border); border-radius: 7px; font: inherit; } input[type=checkbox] { accent-color: var(--app-accent); width: 18px; height: 18px; } input:disabled { opacity: .6; } .record-form-actions { display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid var(--app-header-border); padding-top: 20px; } .form-note { padding: 10px 12px; background: var(--app-surface-soft); color: var(--app-text-muted); font-size: 12px; line-height: 1.8; margin: 0; } .form-error { color: var(--app-accent-alt); font-size: 13px; } .feedback-original { padding: 15px; border: 1px solid var(--app-header-border); border-radius: 8px; white-space: pre-wrap; overflow-wrap: anywhere; } .feedback-original h3 { font-size: 14px; } .feedback-original p { font-size: 13px; }
@media (max-width: 550px) { .records-toolbar { gap: 6px; } .records-toolbar .el-input { min-width: 0; } h1 { font-size: 24px; } }
</style>
