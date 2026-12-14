<template>
  <div class="blog-page">
    <header class="journal-hero"><div class="hero-copy"><span class="eyebrow">{{ $t('文字 · 灵感 · 日常') }}</span><h1>{{ $t('把思考写成文章，') }}<br/><em>{{ $t('把经历留成故事。') }}</em></h1><p>{{ $t('在这里记录学习、探索与生活，让每一次思考都有迹可循。') }}</p><router-link to="/author" class="hero-author">{{ $t('认识作者') }} <el-icon><ArrowRight /></el-icon></router-link></div><div class="hero-art" aria-hidden="true"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><span class="art-asterisk">✳</span><div class="art-caption">{{ $t('记录，让想法生长') }}</div></div></header>
    <div class="journal-layout"><main class="journal-main"><div class="journal-toolbar"><div><span class="section-marker"></span><h2>{{ $t('文章集') }}</h2><span v-if="files" class="article-count">{{ displayedFiles.length }} {{ $t('篇') }}</span></div><div class="journal-filters"><el-input v-model="query" :prefix-icon="Search" :placeholder="$t('搜索文章...')" :aria-label="$t('搜索文章...')" clearable/><el-select v-model="authorFilter" :placeholder="$t('作者')" :aria-label="$t('作者')" clearable><el-option v-for="a in authors" :key="a" :label="a" :value="a"/></el-select></div></div>
    <div v-if="error" class="journal-empty" role="alert"><h3>{{ $t('文章暂时未能加载') }}</h3><p>{{ error }}</p><button @click="getAllFile">{{ $t('重试') }}</button></div>
    <div v-else-if="displayedFiles.length" class="blog-list"><article v-for="(file, index) in displayedFiles" :key="file.id" class="blog-card"><router-link :to="{ name: 'documentDetail', params: { id: file.id } }" class="article-link"><div class="card-cover" :class="'cover-tone-' + index % 3" aria-hidden="true"><span class="cover-initial">{{ getTitle(file).slice(0, 1) }}</span><span class="cover-lines"></span><span class="cover-number">{{ String(index + 1).padStart(2, '0') }}</span></div><div class="card-body"><div class="card-meta"><span>{{ file.author }}</span><span class="meta-dot">·</span><time>{{ formatTime(file.update_time || file.created_time) }}</time><span class="visibility-badge">{{ file.is_public ? $t('公开') : $t('私密') }}</span></div><h2>{{ getTitle(file) }}</h2><p>{{ getExcerpt(file.content) }}</p><span class="read-more">{{ $t('阅读全文') }} <el-icon><ArrowRight /></el-icon></span></div></router-link></article></div>
    <div v-else class="journal-empty" role="status"><h3>{{ files ? $t('暂无文章') : $t('加载中...') }}</h3><p v-if="files">{{ query || authorFilter ? $t('没有找到匹配的文章，试试调整搜索条件') : $t('还没有人发布文章，去 Document 页面创建第一篇吧') }}</p></div></main>
    <aside class="journal-aside"><section class="aside-intro"><span class="eyebrow">{{ $t('关于这片空间') }}</span><h2>{{ $t('让好奇心，') }}<br/>{{ $t('有一个安放的地方。') }}</h2><p>{{ $t('一份持续更新的个人记录，也是一处连接学习、创作与生活的小小空间。') }}</p><router-link to="/author">{{ $t('关于作者') }}<el-icon><ArrowRight /></el-icon></router-link></section><section class="aside-links"><h3>{{ $t('继续探索') }}</h3><router-link to="/research">{{ $t('科研学习') }}<el-icon><ArrowRight /></el-icon></router-link><router-link to="/changelog">{{ $t('更新日志') }}<el-icon><ArrowRight /></el-icon></router-link></section></aside></div>
  </div>
</template>
<script setup>

import { t as uiText } from '@/i18n'

    import { ref, onMounted, computed } from 'vue'
    import {useRouter} from 'vue-router'
    import { documentApi } from '@/api/documentApi';

    import { Search, ArrowRight } from '@element-plus/icons-vue'
    import dayjs from 'dayjs'
    import { getErrorMessage } from '@/utils/requestError'

    const router = useRouter()

    const files = ref(null)
    const query = ref('')
    const error = ref('')
    const authorFilter = ref('')

    onMounted(() => {
        getAllFile()
    })

    const getAllFile = async () => {
        error.value = ''
        try{
            const res = await documentApi.getAll()
            if(res.code === 200){
                files.value = res.data
            }else{
                error.value = getErrorMessage({ response: { data: res, status: res.code } })
            }
        }catch(err){
            error.value = getErrorMessage(err)
        }
    }

    const formatTime = (time) => {
        if (!time) return ''
        return dayjs(time).format('YYYY-MM-DD')
    }



    const authors = computed(() => {
      const list = files.value || []
      return Array.from(new Set(list.map(f => f.author))).filter(Boolean)
    })

    const displayedFiles = computed(() => {
      const list = files.value || []
      const q = query.value.trim().toLowerCase()
      const af = authorFilter.value
      return list.filter(f => {
        const matchAuthor = af ? f.author === af : true
        const contentText = String(f.content || '').toLowerCase()
        const titleText = String(f.title || '').toLowerCase()
        const matchQuery = q ? (
          contentText.includes(q) ||
          titleText.includes(q) ||
          String(f.author || '').toLowerCase().includes(q)
        ) : true
        return matchAuthor && matchQuery
      }).sort((a, b) => (Date.parse(b.update_time || b.created_time) || 0) - (Date.parse(a.update_time || a.created_time) || 0))
    })

    const stripHtml = (html) => {
      return String(html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    }
    const getTitle = (file) => {
      const directTitle = String(file?.title || '').trim()
      if (!directTitle) return uiText("未命名文章")
      return directTitle.length > 36 ? directTitle.slice(0, 36) + '…' : directTitle
    }
    const getExcerpt = (html) => {
      const text = stripHtml(html)
      return text.length > 160 ? text.slice(0, 160) + '…' : text
    }


</script>
<style scoped>
.blog-page { min-height: 100%; color: var(--app-text-main); background: transparent; padding: clamp(20px, 4vw, 56px); box-sizing: border-box; }
.journal-hero { position: relative; overflow: hidden; max-width: 1240px; margin: 0 auto 42px; display: grid; grid-template-columns: 1.25fr 1fr; min-height: 300px; border: 1px solid var(--app-header-border); border-radius: 24px; background: var(--app-surface); }
.hero-copy { padding: clamp(26px,4vw,54px); position: relative; z-index: 1; } .eyebrow { font-size: 11px; letter-spacing: .14em; color: var(--app-accent); } h1 { font-size: clamp(28px,3.3vw,46px); line-height: 1.4; letter-spacing: -.04em; font-weight: 650; margin: 22px 0 18px; color: var(--app-text-strong); } h1 em { font-style: normal; color: var(--app-accent); } .hero-copy p { font-size: 13px; line-height: 1.9; max-width: 400px; color: var(--app-text-muted); }
.hero-author { display: inline-flex; align-items: center; gap: 16px; font-size: 12px; text-decoration: none; margin-top: 16px; padding: 11px 16px; border: 1px solid var(--app-header-border); border-radius: 30px; color: var(--app-text-main); background: var(--app-surface-strong); }
.hero-art { position: relative; display: grid; place-items: center; background: linear-gradient(140deg, var(--app-accent-soft), var(--app-surface-soft-alt)); overflow: hidden; min-height: 260px; } .art-asterisk { font-size: clamp(100px,16vw,220px); color: var(--app-accent); font-weight: 200; transform: rotate(-12deg); line-height: 1; opacity: .8; } .art-orbit { position: absolute; width: 320px; height: 320px; border: 1px solid var(--app-header-border); border-radius: 50%; } .orbit-one { transform: translate(90px,-80px); } .orbit-two { width: 460px; height: 460px; transform: translate(-90px,100px); } .art-caption { position: absolute; bottom: 24px; left: 28px; font-size: 11px; color: var(--app-text-muted); letter-spacing: .15em; }
.journal-layout { max-width: 1240px; margin: auto; display: grid; grid-template-columns: minmax(0,1fr) 250px; gap: 36px; } .journal-main { min-width: 0; } .journal-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 22px; } .journal-toolbar > div:first-child { display: flex; align-items: center; gap: 10px; flex-shrink: 0; } .journal-toolbar h2 { margin: 0; font-size: 17px; font-weight: 550; } .section-marker { width: 4px; height: 18px; border-radius: 4px; background: var(--app-accent); } .article-count { font-size: 11px; color: var(--app-text-muted); } .journal-filters { display: flex; gap: 10px; min-width: 0; } .journal-filters .el-input { width: 210px; } .journal-filters .el-select { width: 110px; }
.blog-list { display: grid; gap: 18px; } .blog-card { border: 1px solid var(--app-header-border); background: var(--app-surface); border-radius: 16px; overflow: hidden; transition: transform .2s,border-color .2s; } .blog-card:hover { transform: translateY(-3px); border-color: var(--app-accent); } .article-link { display: flex; color: inherit; text-decoration: none; } .card-cover { width: 175px; min-height: 190px; flex-shrink: 0; position: relative; overflow: hidden; display: grid; place-items: center; background: var(--app-accent-soft); color: var(--app-accent); } .cover-tone-1 { background: var(--app-accent-alt-soft); color: var(--app-accent-alt); } .cover-tone-2 { background: var(--app-surface-soft); } .cover-initial { font-size: 76px; font-family: Georgia,serif; opacity: .5; } .cover-number { position: absolute; top: 16px; left: 18px; font-size: 11px; } .cover-lines { position: absolute; width: 180px; height: 180px; border: 1px solid currentColor; opacity: .12; border-radius: 50%; transform: translate(65px,55px); }
.card-body { padding: 24px; min-width: 0; flex: 1; } .card-meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 10px; color: var(--app-text-muted); } .visibility-badge { margin-left: auto; border: 1px solid var(--app-header-border); border-radius: 20px; padding: 2px 7px; } .card-body h2 { font-size: 19px; line-height: 1.5; margin: 14px 0 10px; overflow-wrap: anywhere; color: var(--app-text-strong); } .card-body p { font-size: 12px; line-height: 1.9; color: var(--app-text-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0 0 18px; overflow-wrap: anywhere; } .read-more { display: inline-flex; gap: 12px; align-items: center; color: var(--app-accent); font-size: 11px; }
.journal-aside { padding-top: 3px; } .aside-intro { padding: 27px 23px; border-radius: 16px; background: var(--app-surface-soft); border: 1px solid var(--app-header-border); } .aside-intro h2 { font-size: 23px; line-height: 1.7; font-weight: 500; letter-spacing: -.03em; margin: 22px 0 18px; } .aside-intro p { font-size: 12px; line-height: 2; color: var(--app-text-muted); } .aside-intro a, .aside-links a { display: flex; align-items: center; justify-content: space-between; text-decoration: none; color: var(--app-accent); font-size: 12px; padding: 14px 0 0; } .aside-links { padding: 26px 4px; } .aside-links h3 { font-size: 11px; color: var(--app-text-muted); font-weight: 500; } .aside-links a { padding: 15px 0; border-bottom: 1px solid var(--app-header-border); color: var(--app-text-main); }
.journal-empty { padding: 65px 20px; text-align: center; border: 1px dashed var(--app-header-border); border-radius: 16px; color: var(--app-text-muted); } .journal-empty h3 { font-size: 16px; } .journal-empty p { font-size: 13px; line-height: 1.8; } .journal-empty button { padding: 10px 20px; border: 1px solid var(--app-header-border); border-radius: 8px; background: var(--app-surface); color: var(--app-accent); cursor: pointer; }
a:focus-visible, button:focus-visible { outline: 2px solid var(--app-accent); outline-offset: 3px; }
@media(max-width:1100px) { .journal-layout { grid-template-columns: minmax(0,1fr); } .journal-aside { display: none; } }
@media(max-width:767px) { .blog-page { padding: 16px 14px 28px; } .journal-hero { grid-template-columns: 1fr; min-height: 0; border-radius: 18px; margin-bottom: 26px; } .hero-copy { padding: 26px 23px; } h1 { font-size: 28px; margin-top: 18px; } .hero-art { display: none; } .hero-author { min-height: 24px; } .journal-toolbar { flex-wrap: wrap; gap: 14px; } .journal-filters { width: 100%; } .journal-filters .el-input { width: auto; flex: 1; min-width: 0; } .journal-filters .el-select { width: 100px; } .article-link { flex-direction: column; } .card-cover { width: 100%; min-height: 110px; height: 110px; } .cover-initial { font-size: 60px; } .card-body { padding: 20px; } .card-body h2 { font-size: 18px; } .card-meta { font-size: 11px; } .card-body p { font-size: 13px; } .read-more { min-height: 32px; font-size: 12px; } }
@media(prefers-reduced-motion:reduce) { .blog-card { transition: none; } .blog-card:hover { transform: none; } }
</style>
