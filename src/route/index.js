import  { createRouter, createWebHashHistory} from 'vue-router'
import { usePluginStore } from '@/stores/pluginStore'
import { builtinForPath } from '@/utils/pluginAccess'
import { userApi } from '@/api/userApi'
import { useUserStore } from '@/stores/userStore'
import { createSessionGuard } from '@/utils/authGuard'
import { useTimerStore } from '@/stores/timerStore'

const routes = [
    { path: '/manage/login', name: 'managementLogin', component: () => import('@/Components/management/AdminLogin.vue') },
    {
        path: '/manage', component: () => import('@/Components/management/AdminShell.vue'), meta: { requiresAdvanced: true },
        children: [
            { path: '', component: () => import('@/Components/management/AdminOverview.vue') },
            { path: 'settings', component: () => import('@/Components/siteSettingsVue.vue') },
            { path: ':resource(users|plugins|documents|comments|feedback|releases|audit)', component: () => import('@/Components/management/AdminRecords.vue') },
        ]
    },
    {
        path: '/',
        name: 'login',
        component: () => import('@/Components/loginVue.vue')
    },
    {
        path: '/register',
        name: 'register',
        component: () => import('@/Components/registerVue.vue')
    },
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/Components/dashboardVue.vue'),
        children:[
            { path: '/appearance', name: 'appearance', component: () => import('@/Components/PersonalAppearance.vue') },
            { path: '/changelog', name: 'changelog', component: () => import('@/Components/Changelog.vue') },
            { path: '/research', name: 'research', component: () => import('@/Components/research/ResearchStudio.vue') },
            { path: '/plugins', name: 'plugins', component: () => import('@/Components/pluginsVue.vue') },
            {
                path: '/calligraphy',
                name: 'calligraphy',
                component: () => import('@/Components/arts/CalligraphyQuiz.vue'),
            },
            {
                path: '/calligraphy/practice',
                name: 'calligraphyPractice',
                component: () => import('@/Components/arts/LearningStudio.vue'),
                props: { mode: 'calligraphy' }
            },
            {
                path: '/sealCarving',
                name: 'sealCarving',
                component: () => import('@/Components/arts/LearningStudio.vue'),
                props: { mode: 'sealCarving' }
            },
            {
                path: '/terminal',
                name: 'terminal',
                component: () => import('@/Components/terminalVue.vue')
            },
            {
                path: '/ebooks',
                name: 'ebooks',
                component: () => import('@/Components/ebooksVue.vue')
            },
            {
                path: "/video",
                name: 'video',
                component: () => import('@/Components/videoVue.vue')
            },
            {
                path: '/document',
                name: 'document',
                component: () => import('@/Components/documentVue.vue')
            },
            {
                path: '/navigator',
                name: 'navigator',
                component: () => import('@/Components/navigatorVue.vue')
            },
            {
                path: '/appLauncher',
                name: 'appLauncher',
                component: () => import('@/Components/appLauncherVue.vue')
            },
            {
                path: '/transfer',
                name: 'transfer',
                component: () => import('@/Components/transferVue.vue')
            },
            {
                path: '/getDocument',
                name: 'getDocument',
                component: () => import('@/Components/getDocumentVue.vue')
            },
            {
                path: '/todoList',
                name: 'todoList',
                component: () => import('@/Components/toDoListVue.vue')
            },
            {
                path: '/chat',
                name: 'chat',
                component: () => import('@/Components/chatVue.vue')
            },
            {
                path: '/agent',
                name: 'agent',
                component: () => import('@/Components/agentVue.vue')
            },
            {
                path: '/profile/:id',
                name: 'profile',
                component: () => import('@/Components/profileVue.vue')
            },
            {
                path: '/documentDetail/:id',
                name: 'documentDetail',
                component: () => import('@/Components/documentDetailVue.vue')
            },
            {
                path: '/music',
                name: 'music',
                component: () => import('@/views/musicVue.vue')
            },
            {
                path: '/qiMen',
                name: 'qiMen',
                component: () => import('@/Components/qiMenVue.vue')
            },
            {
                path: '/timer',
                name: 'timer',
                component: () => import('@/Components/timerVue.vue')
            },
            {
                path: '/calculator',
                name: 'calculator',
                component: () => import('@/Components/calculatorVue.vue')
            },
            {
                path: '/decision',
                name: 'decision',
                component: () => import('@/Components/decisionVue.vue')
            },
            {
                path: '/email',
                name: 'email',
                component: () => import('@/Components/emailVue.vue')
            },
            {
                path: '/guide',
                name: 'guide',
                component: () => import('@/Components/guideVue.vue')
            },
            {
                path: '/feedback',
                name: 'feedback',
                component: () => import('@/Components/feedbackVue.vue')
            },
            {
                path: '/author',
                name: 'author',
                component: () => import('@/Components/authorVue.vue')
            },
            {
                path: '/siteSettings',
                name: 'siteSettings',
                meta: { requiresAdvanced: true },
                component: () => import('@/Components/siteSettingsVue.vue')
            },
            {
                path: '/timetable',
                name: 'timetable',
                component: () => import('@/Components/timetableVue.vue')
            },
            {
                path: '/systemMonitor',
                name: 'systemMonitor',
                component: () => import('@/Components/systemMonitorVue.vue')
            }
        ]
    },
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export const verifySession = createSessionGuard({
    fetchUser: () => userApi.getCurrentUser({ silentError: true, showLoading: false, skipAuthRedirect: true }),
    acceptUser: user => { const store = useUserStore(); if (store.user.name !== user.username) store.setUsername(user.username); store.setAvatar(user.avatar_url); store.setAdvanced(user.is_advanced) },
    clearUser: () => { useUserStore().setUser('', 0); usePluginStore().reset(); useTimerStore().reset(); useTimerStore().resetStopwatch() },
})
router.beforeEach(verifySession)
router.beforeEach(async to => {
    const target = builtinForPath(to.path)
    if (!target) return true
    const plugins = usePluginStore()
    try { await plugins.refresh() } catch { return { path: '/plugins', query: { required: target, error: 'access' } } }
    return plugins.canOpen(to.path) ? true : { path: '/plugins', query: { required: target } }
})
export default router;
