<template>
  <div class="navigator">
    <el-drawer v-model="showAddIcon" :title="$t(&quot;添加导航&quot;)" size="640px" class="add-drawer">
      <addIconVue v-if="showAddIcon" @added="onAdded" />
    </el-drawer>

    <el-dialog v-model="showEdit" :title="$t(&quot;编辑导航&quot;)" width="520px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item :label="$t(&quot;Name&quot;)" prop="name">
          <el-input v-model="editForm.name" :placeholder="$t(&quot;如：GitHub&quot;)" />
        </el-form-item>
        <el-form-item :label="$t(&quot;URL&quot;)" prop="url">
          <el-input v-model="editForm.url" :placeholder="$t(&quot;如：https://github.com&quot;)" />
        </el-form-item>
        <el-form-item :label="$t(&quot;Image&quot;)" prop="img">
          <el-input v-model="editForm.img" :placeholder="$t(&quot;图片链接，可留空使用站点图标&quot;)" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEdit = false">{{ $t("取消") }}</el-button>
        <el-button type="primary" @click="saveEdit">{{ $t("保存") }}</el-button>
      </template>
    </el-dialog>

    <div class="header">
      <h2 class="title">{{ $t("我的导航") }}</h2>
      <p class="subtitle">{{ $t("常用网站快捷入口") }}</p>
    </div>

    <div class="order-toolbar">
      <span class="toolbar-label">{{ $t("拖拽模式") }}</span>
      <el-radio-group v-model="dragMode" size="small">
        <el-radio-button :label="$t(&quot;insert&quot;)">{{ $t("插入") }}</el-radio-button>
        <el-radio-button :label="$t(&quot;swap&quot;)">{{ $t("交换") }}</el-radio-button>
      </el-radio-group>
    </div>

    <el-row :gutter="16" class="grid">
      <el-col :xs="12" :sm="8" :md="6" :lg="4" v-for="(icon, index) in icons" :key="icon.id">
        <div
          class="drag-wrap"
          :class="{ 'drag-over': dragOverIndex === index }"
          draggable="true"
          @dragstart="onDragStart(index)"
          @dragenter="onDragEnter(index)"
          @dragover.prevent="onDragOver(index)"
          @dragleave="onDragLeave"
          @drop.prevent="onDrop(index)"
          @dragend="onDragEnd"
        >
          <el-card shadow="hover" class="card" @click="openLink(icon.url)">
            <button class="card-edit" :title="$t(&quot;编辑&quot;)" @click.stop="openEdit(icon)">✎</button>
            <button class="card-remove" :title="$t(&quot;删除&quot;)" @click.stop="remove(icon)">×</button>
            <img :src="displayImg(icon)" class="card-img" />
            <div class="card-name">{{ icon.name }}</div>
          </el-card>
        </div>
      </el-col>
    </el-row>

    <div class="floating-add" @click="addIcon" :title="$t(&quot;添加导航&quot;)">
      <img :src="add" :alt="$t(&quot;添加&quot;)" />
    </div>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { onMounted, ref } from 'vue';
import addIconVue from './addIcon.vue';
import { navigatorApi } from '@/api/navigatorApi'
import { ElMessage } from 'element-plus'

const icons = ref([])
const dragMode = ref("insert")

const openLink = (url) => {
  window.open(url, '_blank')
}

const getSiteFavicon = (url) => {
  if (!url) return ''
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`)
    return `${u.origin}/favicon.ico`
  } catch (e) {
    return ''
  }
}

const displayImg = (icon) => {
  if (icon?.img) return icon.img
  return getSiteFavicon(icon?.url) || '/favicon.ico'
}

const showAddIcon = ref(false)
const add = ref('/icon/add.png')
const addIcon = () => {
  showAddIcon.value = true
}

const getIcons = async () => {
  const response = await navigatorApi.getAllNavigators()
  icons.value = response.data || []
}

onMounted(() => {
  getIcons()
})

const onAdded = async () => {
  showAddIcon.value = false
  await getIcons()
  ElMessage.success(uiText("已添加导航"))
}

const remove = async (icon) => {
  try {
    const res = await navigatorApi.removeNavigator({ ...icon })
    if (res.code === 200) {
      ElMessage.success(uiText("已删除"))
      await getIcons()
    } else {
      ElMessage.error(res.msg || uiText("删除失败"))
    }
  } catch (e) {
    ElMessage.error(uiText("删除失败"))
  }
}

const showEdit = ref(false)
const editForm = ref({
  id: null,
  name: '',
  url: '',
  img: '',
})

const openEdit = (icon) => {
  editForm.value = {
    id: icon.id,
    name: icon.name || '',
    url: icon.url || '',
    img: icon.img || '',
  }
  showEdit.value = true
}

const saveEdit = async () => {
  try {
    const payload = { ...editForm.value }
    if (!payload.img) {
      payload.img = getSiteFavicon(payload.url)
    }
    const res = await navigatorApi.updateNavigator(payload)
    if (res.code === 200) {
      ElMessage.success(uiText("已保存"))
      showEdit.value = false
      await getIcons()
    } else {
      ElMessage.error(res.msg || uiText("保存失败"))
    }
  } catch (e) {
    ElMessage.error(uiText("保存失败"))
  }
}

const dragFromIndex = ref(null)
const dragOverIndex = ref(null)
const dragFromId = ref(null)
const dropTargetId = ref(null)
const pendingAction = ref(null)
const dragEnterCounter = ref(0)

const resetDragState = () => {
  dragFromIndex.value = null
  dragOverIndex.value = null
  dragFromId.value = null
  dropTargetId.value = null
  pendingAction.value = null
  dragEnterCounter.value = 0
}

const onDragStart = (index) => {
  dragFromIndex.value = index
  dragFromId.value = icons.value[index]?.id ?? null
  pendingAction.value = null
}

const onDragEnter = (index) => {
  dragEnterCounter.value++
  dragOverIndex.value = index
}

const onDragOver = (index) => {
  dragOverIndex.value = index
}

const onDragLeave = () => {
  dragEnterCounter.value--
  if (dragEnterCounter.value <= 0) {
    dragEnterCounter.value = 0
    dragOverIndex.value = null
  }
}

const onDrop = (toIndex) => {
  const fromIndex = dragFromIndex.value
  if (fromIndex === null || fromIndex === undefined) return
  if (toIndex === fromIndex) return

  const fromIcon = icons.value[fromIndex]
  const toIcon = icons.value[toIndex]
  if (!fromIcon || !toIcon) return

  if (dragMode.value === 'swap') {
    const draggedItem = fromIcon
    icons.value.splice(fromIndex, 1, toIcon)
    icons.value.splice(toIndex, 1, draggedItem)
    pendingAction.value = "swap"
    dragFromId.value = draggedItem.id
    dropTargetId.value = toIcon.id
  } else {
    const [draggedItem] = icons.value.splice(fromIndex, 1)
    icons.value.splice(toIndex, 0, draggedItem)
    pendingAction.value = "insert"
    dragFromId.value = draggedItem.id
    dropTargetId.value = draggedItem.id
    dragFromIndex.value = toIndex
  }

  dragEnterCounter.value = 0
  dragOverIndex.value = null
}

const onDragEnd = async () => {
  if (!pendingAction.value) {
    resetDragState()
    return
  }

  try {
    let res
    if (pendingAction.value === 'swap') {
      res = await navigatorApi.swapNavigatorOrder({
        source_id: dragFromId.value,
        target_id: dropTargetId.value,
      })
    } else {
      const targetIndex = icons.value.findIndex(item => item.id === dragFromId.value)
      res = await navigatorApi.insertNavigatorOrder({
        id: dragFromId.value,
        target_index: targetIndex,
      })
    }

    if (res.code === 200) {
      ElMessage.success(dragMode.value === 'swap' ? uiText("已交换顺序") : uiText("已插入排序"))
    } else {
      ElMessage.error(res.msg || uiText("更新顺序失败"))
      await getIcons()
    }
  } catch (e) {
    ElMessage.error(uiText("更新顺序失败"))
    await getIcons()
  } finally {
    resetDragState()
  }
}
</script>

<style scoped>
.navigator {
  padding: 16px;
  height: 100%;
  box-sizing: border-box;
  overflow: auto;
}
.add-drawer :deep(.el-drawer__header) {
  background: linear-gradient(90deg, rgba(0, 245, 255, 0.25) 0%, rgba(255, 0, 204, 0.22) 100%);
  color: #dffbff;
  padding: 18px 22px;
  margin-bottom: 0;
  border-bottom: 1px solid rgba(0, 255, 255, 0.25);
}
.add-drawer :deep(.el-drawer__header .el-drawer__title) {
  font-size: 18px;
  font-weight: 700;
}
.add-drawer :deep(.el-drawer__body) {
  background:
    radial-gradient(900px 400px at -120px -120px, rgba(0, 245, 255, 0.12) 0%, rgba(0, 245, 255, 0) 60%),
    radial-gradient(600px 300px at 110% 0%, rgba(255, 0, 204, 0.10) 0%, rgba(255, 0, 204, 0) 60%),
    linear-gradient(180deg, #0a0f20 0%, #10162b 100%);
  padding: 20px;
}
.header {
  margin-bottom: 12px;
}
.title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #9ef7ff;
  text-shadow: 0 0 10px rgba(0, 245, 255, 0.35);
}
.subtitle {
  margin: 4px 0 0;
  color: #88a7bf;
  font-size: 12px;
}
.order-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 12px 0 16px;
}
.toolbar-label {
  color: #88a7bf;
  font-size: 13px;
}
.grid {
  margin-top: 8px;
}
.drag-wrap {
  width: 100%;
}
.drag-wrap.drag-over .card {
  outline: 2px dashed rgba(0, 245, 255, 0.65);
  outline-offset: 2px;
}
.card {
  text-align: center;
  cursor: pointer;
  position: relative;
  border: 1px solid rgba(0, 255, 255, 0.18);
  background: rgba(9, 15, 34, 0.88);
}
.card-img {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  object-fit: cover;
}
.card-name {
  margin-top: 8px;
  font-size: 14px;
  color: #d6fbff;
}
.card-remove {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 11px;
  background: rgba(255, 0, 204, 0.2);
  color: #ff92e7;
  font-size: 16px;
  line-height: 22px;
  cursor: pointer;
}
.card-edit {
  position: absolute;
  top: 6px;
  right: 32px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 11px;
  background: rgba(0, 245, 255, 0.16);
  color: #9ef7ff;
  font-size: 14px;
  line-height: 22px;
  cursor: pointer;
}
.floating-add {
  position: fixed;
  right: 32px;
  bottom: 32px;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(180deg, #00f5ff 0%, #ff00cc 100%);
  box-shadow: 0 0 18px rgba(0, 245, 255, 0.38), 0 0 26px rgba(255, 0, 204, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  cursor: pointer;
}
.floating-add img {
  width: 36px;
  height: 36px;
  filter: brightness(0) invert(1);
}
.floating-add:hover {
  transform: translateY(-1px);
  transition: transform 0.15s ease;
}

@media (max-width: 768px) {
  .navigator {
    padding: 10px;
  }
  .title {
    font-size: 18px;
  }
  .card-img {
    width: 48px;
    height: 48px;
  }
  .card-name {
    font-size: 12px;
  }
  .card-remove {
    width: 24px;
    height: 24px;
    font-size: 18px;
    top: 4px;
    right: 4px;
  }
  .card-edit {
    width: 24px;
    height: 24px;
    font-size: 16px;
    top: 4px;
    right: 30px;
  }
  .floating-add {
    right: 16px;
    bottom: 24px;
    width: 52px;
    height: 52px;
  }
  .floating-add img {
    width: 28px;
    height: 28px;
  }
  .order-toolbar {
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>
