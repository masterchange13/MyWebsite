# Raspberrypi Console

运行在树莓派上的个人聚合空间 — Vue 3 + Django 全栈项目。

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vue 3 · Vue Router · Pinia · Element Plus · Vite |
| 后端 | Django 5 · Channels (WebSocket) · MySQL · Redis |
| 部署 | Nginx · Docker · daphne (ASGI) |
| PWA | Manifest · Service Worker · iOS 支持 |

## 项目结构

```
MyWebsite/              前端 (Vue 3)
├── src/
│   ├── Components/     页面组件
│   ├── api/            API 模块
│   ├── stores/         Pinia 状态管理
│   ├── utils/          工具函数
│   ├── websocket/      WebSocket 管理
│   └── route/          路由配置
└── public/             静态资源 (PWA 图标/manifest/sw.js)

MyWebsiteBackend/       后端 (Django)
├── users/              用户/导航/应用启动器
├── chat/               聊天 (WebSocket + Redis 在线状态)
├── decisionHelper/     决策助手历史
├── emailer/            邮件发送 (SMTP + 附件)
├── document/           文档
├── music/              音乐
├── to_do_list/         待办
├── agent/              智能助手
├── qi_men_dun_jia/     奇门遁甲
└── config/             站点设置/反馈
```

## 开发环境

```sh
# 前端 (5173 端口)
npm install
npm run dev

# 后端 (8084 端口，需 Redis 运行在 6379)
cd MyWebsiteBackend
daphne -b 0.0.0.0 -p 8084 MyWebsiteBackend.asgi:application
```

WebSocket 需要 daphne (ASGI) 启动，普通 runserver 不支持。

## 生产部署

```sh
# 前端构建
npm run build   # 产物在 dist/，上传到服务器

# 后端（服务器上）
cd MyWebsiteBackend
daphne -b 0.0.0.0 -p 8083 MyWebsiteBackend.asgi:application

# Nginx 配置参考项目根目录 nginx.conf
```

当前前端仓库的 `nginx.conf` 使用后端端口 **8083**，外层工作区的另一份示例使用 **8084**；Docker Compose 使用 **8088**。部署时让 HTTP 和 WebSocket 代理都指向实际 Daphne 端口。

终端必须代理 `/terminal/ws/`（不是 `/api/terminal/ws/`），并发送 `Upgrade`、`Connection` 头。配置已包含独立规则；更新前端 `dist` 不会自动更新服务器 Nginx 配置。将该规则同步到 `sudo nginx -T` 显示的实际生效 `server` 块中，执行 `sudo nginx -t && sudo systemctl reload nginx`。成功连接应返回 **101 Switching Protocols**；若返回 **200**，检查是否落入 SPA 的 `index.html`，以及修改的配置是否对应当前访问 IP/域名的站点。后台需使用 Daphne 的 `MyWebsiteBackend.asgi:application`，不能使用仅支持 HTTP 的 WSGI 服务。

## 功能清单

- Entertainment → 书法学习 `/calligraphy`：笔法、墨法、构造、结字共 40 道单选题，支持按分类顺序学习、每轮不重复的随机学习、错题复习、答案解析与断点续学。学习记录按账号保存在当前浏览器，不跨设备同步。课程与手写练习在 `/calligraphy/practice`；篆刻学习在 `/sealCarving`。参考字与印稿使用系统字体，不作为碑帖原图或篆字字典。

### 网站管理端

访问 `/#/manage/login`，使用网站高级用户账号登录；已登录的高级用户也可点击顶部快捷按钮、电脑导航栏或手机菜单中的“管理后台”，直接进入管理概览。普通用户不显示这些入口。此入口使用网站用户表的 `is_advanced`，与 Django 自带 `/admin/` 的管理员账号体系独立。

管理端支持：概览统计、用户搜索与新建、邮箱和语言修改、高级用户授权、密码重置、插件上下架及资料修改、文章新建和编辑、评论维护、反馈回复与处理状态、网站全局配置、只读操作日志。用户密码不会返回到页面，重置密码会注销该用户旧会话。不能撤销自己的高级权限；内置插件不能删除或改写路由，摄像头和终端保留高级用户限制。网站全局配置现在也仅允许高级用户保存。

升级后端后执行 `python manage.py migrate`，创建 `website_admin_auditlog` 操作日志表，再重启 Daphne 并部署新的前端 `dist`。现有 `/api/` 代理覆盖全部管理接口，无需新增 Nginx 路由。数据库连接地址、账号等仍由部署环境变量配置；管理端通过表单修改业务数据。

### 本地开发的 CSRF 与代理

登录拦截：只有登录页、注册页可以直接访问。进入其他页面前会向 `/users/me/` 验证服务器会话，本地缓存的用户名不作为登录凭证。登录后返回原页面；会话失效、接口返回 401、窗口重新获得焦点或每 30 秒检查发现失效时会返回登录页。后端统一保护功能接口和媒体下载；登录页外观、语言、CSRF 及仅返回是否占用的用户名查重接口保留公开访问。Django 管理后台仍使用自身的登录系统。

`npm run dev` 默认访问 `http://localhost`，代理到 `http://localhost:8084`（可用 `VITE_API_TARGET` 覆盖）。Vite 必须保留浏览器的 Host：`changeOrigin: false`，让 Django 收到的 Host 与浏览器 Origin 一致，端口也需一致。修改 Vite 配置后重启开发服务器。

部署到 Nginx 时，API 与 WebSocket 代理使用 `proxy_set_header Host $http_host;` 保留外部访问端口，并由可信代理正确传递 `X-Forwarded-Proto`。真正的跨来源部署需通过后端 `DJANGO_PUBLIC_ORIGINS` 配置完整来源（协议、域名和端口）。来源不匹配与令牌缺失会分别提示；不要禁用 CSRF 校验来解决代理问题。
- Plugins → 插件市场 `/plugins`：内置工具安装/卸载、按账号保存工具箱、搜索分类、网页工具发布/编辑/草稿/下架。网页插件在新标签打开，发布的是入口信息，不安装服务器可执行代码。
- 个人资料页可上传或恢复默认头像。头像保存在后端磁盘，导航栏与聊天列表使用同一头像。

- 语言切换：登录页、顶部导航栏和网站设置支持简体中文/英文。登录后保存在用户表 `language` 字段，跨设备沿用账号设置；游客选择保存在当前服务端会话。界面和学习说明统一切换，文章、聊天、用户名、社区插件内容及练习用汉字保留原文。
- 插件安装门禁：内置工具必须安装后才能使用；菜单只显示已安装且可用的工具，直接输入网址也会校验。卸载会移除入口，工具 API 和终端 WebSocket 同时验证数据库中的安装状态。终端与摄像头还需要高级用户权限。

这批功能需要同步部署后端并执行 `python manage.py migrate`，再部署新 `dist`。头像 API 与插件 API 走现有 `/api/` 代理，无需新增 Nginx 路由。

- 🎬 Media Hub — 视频 / 音乐 / 文档 / 电子书（TXT、EPUB 正文、PDF）/ 文件传输 / 待办清单
- 💻 服务器终端 — Windows / Linux / 树莓派交互式命令行，按账号授权
- 🧭 Navigator — 常用网站快捷入口
- 🚀 App Launcher — 桌面软件启动器（协议链接 + 命令行）
- 💬 Chat — WebSocket 实时聊天（在线状态/未读/通知）
- 🤖 Agent — AI 智能助手
- 📧 Email — SMTP 邮件发送（附件/拖拽/Ctrl+V 粘贴）
- 🎲 Decision Helper — 抛硬币/掷骰子/随机数/多选一
- ⏱️ Timer — 倒计时/秒表（全局运行）
- 🧮 Calculator — 表达式计算器
- 🔮 QiMenDunJia — 奇门遁甲排盘
- 📊 Site Settings — 主题/密度/字号定制
- 📱 PWA — 添加到主屏幕，离线可用（iOS/Android）

## 科研学习

登录后从主导航进入「科研学习」（`/#/research`），普通用户和高级用户均可使用，无需安装插件。桌面和手机导航共用入口，支持中文、英文和现有主题。

- 科研入门：研究问题、文献检索、批判性阅读、研究设计、可复现性、学术表达六个单元，含实践任务及按账号保存的完成进度。
- 论文阅读：记录作者、来源、链接、研究问题、方法、发现、局限和启发。
- 研究计划：目标、产出、里程碑、风险、复盘及截止日期；首页显示逾期计划数量。
- 实验记录：假设、数据与环境版本、操作参数、评价指标、原始结果和结论。
- 支持标题搜索、状态筛选、分页、修改、删除和单条 Markdown 导出。点击保存后同步数据库；离开未保存的编辑会提示，版本冲突会阻止覆盖。

笔记与进度只允许所属登录账号访问。此版本不上传论文文件或自动抓取论文正文；论文 PDF 仍可使用已有电子书功能阅读。更新时先在后端运行 `python manage.py migrate` 并重启 Daphne，再部署 `npm run build` 产生的完整 `dist`。API 沿用 `/api/` 反向代理，无需单独添加 Nginx 路由。

## 更新日志

主导航「更新日志」（`/#/changelog`）按实际填写的变更日期倒序展示已发布记录，支持中英文切换、关键词搜索、变更类型筛选及每页 10 条的分页。所有登录用户可查看，不要求安装插件。

高级用户从管理后台「更新日志管理」（`/#/manage/releases`）新增、编辑、发布或撤回记录。每次功能变更新增一条，填写唯一版本号、变更日期、类型（新增/优化/修复/安全）及中文、英文标题和正文；英文内容可在草稿阶段补充，发布时两种语言都必须完整。正文按纯文本显示，换行保留。记录不开放删除，撤回后仍保留在数据库；管理操作写入操作日志。

初次迁移会补入科研学习与本次更新日志两条已发布说明。后续变更需在管理端继续追加，系统不根据代码提交自动生成变更说明。NAS 部署需执行 `python manage.py migrate`，重启后端并部署完整新 `dist`，无需新增依赖或反向代理路径。

## 未来计划 (Roadmap)

### 1. 系统监控面板 🖥️
树莓派状态监控：CPU 温度、内存、磁盘、网络、运行时间。
后端 `psutil` 采集，前端仪表盘 + WebSocket 实时推送。

### 2. 首页 Dashboard 概览 📊
登录后的总览页：在线用户数、待办数量、系统状态卡片、
最近聊天、快捷入口聚合。

### 3. 日历/日程 📅
带时间维度的日程管理，复用现有 Timer 提醒机制。

### 4. 相册 📷
图片网格浏览 + 时间线，配合 Transfer 上传使用。

### 5. Web 终端 💻
xterm.js + WebSocket SSH，网页直连树莓派终端（注意权限控制）。

### 6. 番茄钟 🍅
Timer 加专注模式：25 分钟工作 + 5 分钟休息循环。

## 已知注意事项

- WebSocket 组名只允许 ASCII 字母数字、`-`、`_`、`.`（新版 channels_redis 校验）
- 邮件密码使用 SMTP 授权码而非登录密码
- natapp 免费隧道可能不支持 WebSocket，部署时需确认
- 前端 HTTP 轮询已移除，在线状态全走 WebSocket 推送
