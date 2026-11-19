<template>
  <div class="auth-language"><LanguageSwitcher /></div>
  <div class="register-page">
    <div class="register-container">
      <div class="left-panel">
        <div class="brand">{{ $t("欢迎加入") }}</div>
        <div class="slogan">{{ $t("更好用的个人站点聚合与影音体验") }}</div>
        <div class="benefits">
          <el-row :gutter="12">
            <el-col :span="12">
              <el-card shadow="never" class="benefit">
                <div class="b-title">{{ $t("导航收藏") }}</div>
                <div class="b-sub">{{ $t("常用网站一键直达") }}</div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="never" class="benefit">
                <div class="b-title">{{ $t("音乐播放") }}</div>
                <div class="b-sub">{{ $t("后台播放与歌词联动") }}</div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="never" class="benefit">
                <div class="b-title">{{ $t("视频卡片") }}</div>
                <div class="b-sub">{{ $t("更清晰的列表视图") }}</div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="never" class="benefit">
                <div class="b-title">{{ $t("文档管理") }}</div>
                <div class="b-sub">{{ $t("内容发布与检索") }}</div>
              </el-card>
            </el-col>
          </el-row>
        </div>
      </div>

      <el-card class="right-panel" shadow="always">
        <div class="panel-title">{{ $t("创建账号") }}</div>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="96px" class="register-form">
          <el-row :gutter="12">
            <el-col :span="24">
              <el-form-item :label="$t(&quot;用户名&quot;)" prop="username">
                <el-input v-model="form.username" :placeholder="$t(&quot;请输入用户名&quot;)" @keyup.enter="submitRegister" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t(&quot;邮箱&quot;)" prop="email">
                <el-input v-model="form.email" :placeholder="$t(&quot;请输入邮箱&quot;)" @keyup.enter="submitRegister" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t(&quot;密码&quot;)" prop="password">
                <el-input v-model="form.password" type="password" :placeholder="$t(&quot;不少于6位&quot;)" show-password @keyup.enter="submitRegister" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t(&quot;确认密码&quot;)" prop="confirm">
                <el-input v-model="form.confirm" type="password" :placeholder="$t(&quot;再次输入&quot;)" show-password @keyup.enter="submitRegister" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <div class="strength">
                <div class="s-text">{{ $t(strengthText) }}</div>
                <el-progress :percentage="strengthPercent" :status="strengthStatus" :stroke-width="8" />
              </div>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t(&quot;昵称&quot;)">
                <el-input v-model="form.nickname" :placeholder="$t(&quot;可选&quot;)" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t(&quot;性别&quot;)">
                <el-select v-model="form.gender" :placeholder="$t(&quot;可选&quot;)">
                  <el-option :label="$t(&quot;男&quot;)" value="male" />
                  <el-option :label="$t(&quot;女&quot;)" value="female" />
                  <el-option :label="$t(&quot;其他&quot;)" value="other" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t(&quot;年龄&quot;)" prop="age">
                <el-input v-model.number="form.age" :placeholder="$t(&quot;可选，整数&quot;)" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t(&quot;头像&quot;)">
                <div class="avatar">
                  <img :src="avatarUrl" alt="avatar" />
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t(&quot;个人简介&quot;)">
                <el-input v-model="form.bio" type="textarea" :rows="3" :placeholder="$t(&quot;简单介绍一下自己&quot;)" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item prop="agree">
                <el-checkbox v-model="form.agree">{{ $t("我已阅读并同意服务条款与隐私政策") }}</el-checkbox>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <div class="actions">
                <el-button type="primary" :loading="loading" @click="submitRegister">{{ $t("注册") }}</el-button>
                <el-button text @click="toLogin">{{ $t("去登录") }}</el-button>
              </div>
            </el-col>
          </el-row>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { t as uiText } from '@/i18n'

import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { safeReturnPath } from '@/utils/authGuard'
import { userApi } from '@/api/userApi'
import { getErrorMessage } from '@/utils/requestError'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'

const router = useRouter()
const route = useRoute()

const formRef = ref()
const loading = ref(false)
const form = ref({
  username: '',
  email: '',
  password: '',
  confirm: '',
  nickname: '',
  gender: '',
  age: null,
  bio: '',
  agree: false
})

const rules = {
  username: [
    { required: true, get message() { return uiText("请输入用户名") }, trigger: ['blur','change'] },
    { validator: async (_r, v, cb) => {
        if (!v) return cb()
        if (v.length < 3) return cb(new Error(uiText("用户名至少3个字符")))
        try {
          const r = await userApi.checkUsername(v)
          const exists = r?.data?.exists
          if (exists) return cb(new Error(uiText("用户名已存在")))
        } catch {}
        cb()
      }, trigger: ['blur'] }
  ],
  email: [
    { required: true, get message() { return uiText("请输入邮箱") }, trigger: ['blur', 'change'] },
    { type: 'email', get message() { return uiText("邮箱格式不正确") }, trigger: ['blur','change'] }
  ],
  password: [
    { required: true, get message() { return uiText("请输入密码") }, trigger: ['blur','change'] },
    { validator: (_r, v, cb) => { if (v && v.length < 6) cb(new Error(uiText("不少于6位"))); else cb() }, trigger: ['blur','change'] }
  ],
  confirm: [
    { required: true, get message() { return uiText("请再次输入密码") }, trigger: ['blur','change'] },
    { validator: (_r, v, cb) => { if (form.value.password && v !== form.value.password) cb(new Error(uiText("两次输入不一致"))); else cb() }, trigger: ['blur','change'] }
  ],
  age: [
    { validator: (_r, v, cb) => { if (v != null && (!Number.isInteger(v) || v <= 0)) cb(new Error(uiText("请输入正整数"))); else cb() }, trigger: ['blur','change'] }
  ],
  agree: [
    { validator: (_r, v, cb) => { if (!v) cb(new Error(uiText("请阅读并同意条款"))); else cb() }, trigger: ['change'] }
  ]
}

const strengthScore = computed(() => {
  const v = form.value.password || ''
  let s = 0
  if (v.length >= 6) s += 30
  if (/[A-Z]/.test(v)) s += 20
  if (/[a-z]/.test(v)) s += 20
  if (/\d/.test(v)) s += 15
  if (/[^A-Za-z0-9]/.test(v)) s += 15
  return Math.min(100, s)
})
const strengthPercent = computed(() => strengthScore.value)
const strengthText = computed(() => {
  const p = strengthScore.value
  if (p < 40) return uiText("密码强度：弱")
  if (p < 70) return uiText("密码强度：中")
  return uiText("密码强度：强")
})
const strengthStatus = computed(() => {
  const p = strengthScore.value
  if (p < 40) return 'exception'
  if (p < 70) return 'warning'
  return "success"
})
const avatarUrl = computed(() => `https://api.dicebear.com/7.x/identicon/svg?seed=${form.value.username || 'user'}`)

const submitRegister = () => {
  if (loading.value) return
  formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    userApi.register({ username: form.value.username, password: form.value.password, email: form.value.email })
      .then((res) => {
        if (res.success ?? res.code === 200) {
          ElMessage.success(res.message || res.msg || uiText("注册成功，请登录"))
          toLogin()
        } else {
          ElMessage.error(getErrorMessage({ response: { data: res }, config: { url: '/users/register/' } }, uiText("注册未成功，请检查填写的信息。")))
        }
      })
      .catch((err) => {
        ElMessage.error(getErrorMessage(err))
      })
      .finally(() => {
        loading.value = false
      })
  })
}

const toLogin = () => router.push({ path: '/', query: { redirect: safeReturnPath(route.query.redirect) } })
</script>

<style scoped>
.register-page {
  height: 100vh;
  height: 100dvh;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #eef5ff 0%, #f8fbff 100%);
  padding: 24px;
  box-sizing: border-box;
}
.register-container {
  width: 960px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.left-panel {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 6px 20px rgba(0,0,0,0.06);
}
.brand {
  font-size: 22px;
  font-weight: 700;
}
.slogan {
  margin-top: 8px;
  color: #666;
}
.benefits {
  margin-top: 16px;
}
.benefit {
  border-radius: 10px;
}
.b-title {
  font-weight: 600;
}
.b-sub {
  font-size: 12px;
  color: #888;
  margin-top: 4px;
}
.right-panel {
  border-radius: 12px;
}
.panel-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
  text-align: center;
}
.register-form .actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}
.strength {
  margin: 4px 0 12px;
}
.s-text {
  font-size: 12px;
  color: #888;
  margin-bottom: 4px;
}
.avatar {
  display: inline-flex;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid #eee;
}
.avatar img {
  width: 48px;
  height: 48px;
}
@media (max-width: 900px) {
  .register-page {
    align-items: flex-start;
    padding: 12px 12px calc(12px + env(safe-area-inset-bottom));
  }
  .register-container {
    width: min(100%, 560px);
    grid-template-columns: 1fr;
  }
  .left-panel {
    display: none;   /* 手机端隐藏宣传面板 */
  }
  .panel-title {
    font-size: 17px;
    margin-bottom: 8px;
  }
  .register-form :deep(.el-form-item) {
    margin-bottom: 12px;
  }
  .register-form :deep(.el-form-item__label) {
    font-size: 13px;
  }
  .actions .el-button {
    width: 100%;
    padding: 12px;
    font-size: 16px;
  }
}
</style>
