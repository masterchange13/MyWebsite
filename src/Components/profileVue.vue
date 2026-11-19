<template>
  <div class="profile-page">
    <el-card class="header" shadow="never">
      <div class="title">{{ isSelfProfile ? $t("个人信息") : $t("{0} 的资料", [targetUsername || targetUserId || $t("用户")]) }}</div>
      <div class="subtitle">{{ isSelfProfile ? $t("账户资料") : $t("用户公开资料") }}</div>
    </el-card>

    <el-card class="body" shadow="always">
      <div class="row">
        <el-avatar :size="72" :src="avatarUrl" />
        <div class="info">
          <div class="name">{{ targetUsername || targetUserId || username }}</div>
          <div class="id">ID: {{ targetUserId || $t("未知") }}</div>
        </div>
      </div>
      <div v-if="isSelfProfile" class="avatar-actions">
        <label class="avatar-upload">{{ uploadingAvatar ? $t("正在上传…") : $t("上传头像") }}<input type="file" accept="image/jpeg,image/png,image/webp" :disabled="uploadingAvatar" @change="uploadAvatar" /></label>
        <el-button v-if="storedAvatar" :loading="uploadingAvatar" @click="removeAvatar">{{ $t("恢复默认头像") }}</el-button>
        <p>{{ $t("JPG、PNG 或 WebP，最大 3 MB。头像保存在本站后端机器磁盘上。") }}</p>
      </div>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="88px" class="form">
        <el-form-item :label="$t(&quot;用户名&quot;)">
          <el-input v-model="form.username" disabled />
        </el-form-item>
        <el-form-item :label="$t(&quot;邮箱&quot;)" prop="email">
          <el-input v-model="form.email" :placeholder="$t(&quot;请输入邮箱&quot;)" :disabled="!isSelfProfile" />
        </el-form-item>
        <el-form-item :label="$t(&quot;创建时间&quot;)">
          <el-input :value="createdTimeText" readonly />
        </el-form-item>
        <el-form-item :label="$t(&quot;用户类型&quot;)">
          <el-tag :type="isAdvanced ? $t(&quot;success&quot;) : 'info'">{{ isAdvanced ? $t("高级用户") : $t("普通用户") }}</el-tag>
        </el-form-item>
        <el-form-item v-if="isSelfProfile" :label="$t(&quot;新密码&quot;)" prop="password">
          <el-input v-model="form.password" type="password" :placeholder="$t(&quot;不少于6位&quot;)" show-password />
        </el-form-item>
        <el-form-item v-if="isSelfProfile" :label="$t(&quot;确认密码&quot;)" prop="confirm">
          <el-input v-model="form.confirm" type="password" :placeholder="$t(&quot;再次输入&quot;)" show-password />
        </el-form-item>
        <div class="actions">
          <el-button @click="goBack">{{ $t("返回") }}</el-button>
          <el-button v-if="isSelfProfile" type="primary" @click="submit">{{ $t("保存") }}</el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { computed, ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import { userApi } from '@/api/userApi'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const username = computed(() => userStore.getUsername())
const targetUserId = computed(() => {
  const raw = String(route.params.id || '').trim()
  if (!raw || raw === 'undefined' || raw === 'null') return ''
  return decodeURIComponent(raw)
})
const targetUsername = computed(() => String(form.value.username || '').trim())
const isSelfProfile = computed(() => {
  return !!targetUsername.value && targetUsername.value === username.value
})
const storedAvatar = ref('')
const uploadingAvatar = ref(false)
const avatarUrl = computed(() => storedAvatar.value || '/default-avatar.svg')
const goBack = () => router.back()

const formRef = ref()
const form = ref({
  username: '',
  email: '',
  password: '',
  confirm: ''
})
const createdTime = ref('')
const isAdvanced = ref(false)
const createdTimeText = computed(() => createdTime.value ? dayjs(createdTime.value).format('YYYY-MM-DD HH:mm') : uiText("未知"))

const rules = {
  email: [
    { type: 'email', get message() { return uiText("邮箱格式不正确") }, trigger: ['blur','change'] }
  ],
  password: [
    { validator: (_rule, val, cb) => { if (val && val.length < 6) cb(new Error(uiText("不少于6位"))); else cb() }, trigger: ['blur','change'] }
  ],
  confirm: [
    { validator: (_rule, val, cb) => { if (form.value.password && val !== form.value.password) cb(new Error(uiText("两次输入不一致"))); else cb() }, trigger: ['blur','change'] }
  ]
}

const loadProfile = async () => {
  try {
    let data = null
    if (targetUserId.value) {
      // chat 等页面带 id 跳转时，只按 id 查目标用户
      const res1 = await userApi.getUserDetail({ id: targetUserId.value })
      data = res1?.data ?? res1
    } else {
      // 无 id 的兜底逻辑（例如直接访问 /profile）
      const res2 = await userApi.getCurrentUser()
      data = res2?.data ?? res2
    }
    form.value.username = data?.username || ''
    form.value.email = data?.email || ''
    createdTime.value = data?.created_time || ''
    isAdvanced.value = data?.is_advanced === true
    storedAvatar.value = data?.avatar_url || ''
    if (isSelfProfile.value) userStore.setAvatar(storedAvatar.value)
  } catch (e) {
    form.value.username = ''
  }
}

async function uploadAvatar(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file || !isSelfProfile.value || uploadingAvatar.value) return
  if (file.size > 3 * 1024 * 1024) { ElMessage.error(uiText("头像不能超过 3 MB")); return }
  uploadingAvatar.value = true
  try {
    const response = await userApi.uploadAvatar(file)
    storedAvatar.value = response.data.avatar_url
    userStore.setAvatar(storedAvatar.value)
    ElMessage.success(uiText("头像已保存到服务器"))
  } catch (error) { ElMessage.error(error.response?.data?.message || uiText("头像上传失败")) }
  finally { uploadingAvatar.value = false }
}
async function removeAvatar() {
  uploadingAvatar.value = true
  try { await userApi.removeAvatar(); storedAvatar.value = ''; userStore.setAvatar(''); ElMessage.success(uiText("已恢复默认头像")) }
  catch (error) { ElMessage.error(error.response?.data?.message || uiText("修改失败")) }
  finally { uploadingAvatar.value = false }
}

const submit = () => {
  if (!isSelfProfile.value) return
  formRef.value.validate(async (valid) => {
    if (!valid) return
    const payload = { email: form.value.email }
    if (form.value.password) payload.password = form.value.password
    try {
      const res = await userApi.updateUser(payload)
      if ((res.success ?? res.code === 200)) {
        ElMessage.success(uiText("保存成功"))
        if (payload.email) form.value.email = payload.email
        form.value.password = ''
        form.value.confirm = ''
        await loadProfile()
      } else {
        ElMessage.error(res.msg || uiText("保存失败"))
      }
    } catch (e) {
      ElMessage.error(uiText("请求失败"))
    }
  })
}

onMounted(async () => {
  await loadProfile()
})

watch(() => route.params.id, () => {
  loadProfile()
})
</script>

<style scoped>
.avatar-actions { margin: 14px 0; } .avatar-actions p { font-size: 12px; color: var(--app-text-muted); }
.avatar-upload { display: inline-block; padding: 8px 14px; color: var(--app-accent); border: 1px solid var(--app-accent); border-radius: 8px; cursor: pointer; margin-right: 10px; }
.avatar-upload input { display: block; max-width: 230px; margin-top: 6px; }
.profile-page {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}
.title {
  font-size: 18px;
  font-weight: 600;
  text-align: center;
}
.subtitle {
  font-size: 12px;
  color: #888;
  margin-top: 2px;
  text-align: center;
}
.header,
.body {
  width: 100%;
  max-width: 680px;
}
.body .row {
  display: flex;
  align-items: center;
  gap: 16px;
  justify-content: center;
}
.info .name {
  font-size: 16px;
  font-weight: 600;
}
.info .id {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}
.actions {
  margin-top: 16px;
}
.form {
  margin-top: 16px;
  max-width: 520px;
  margin-left: auto;
  margin-right: auto;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

/* 移动端：表单 label 顶部布局 */
@media (max-width: 768px) {
  .profile-page {
    padding: 10px;
  }
  .header,
  .body {
    max-width: 100%;
  }
  .form :deep(.el-form-item) {
    flex-direction: column;
    align-items: stretch;
  }
  .form :deep(.el-form-item__label) {
    width: auto !important;
    justify-content: flex-start;
    margin-bottom: 4px;
  }
}
</style>
