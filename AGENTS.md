# 黄韵麟个人设计师作品集官网 - 需求拆解文档

## 产品概述

- **产品类型**: 个人设计师作品集官网（落地页）
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 招聘方、潜在客户、合作方
- **核心价值**: 以黑紫色蒸汽风格的高级视觉呈现，展示视觉设计师黄韵麟（Willing）的专业能力、项目经验与数据成果，建立专业人物画像并促进对接
- **界面语言**: 中文（含英文装饰性标题）
- **主题偏好**: user_specified（暗色基底 + 黑紫色蒸汽风格）
- **导航模式**: 锚点导航（单页六模块滚动）
- **导航布局**: Topbar（顶部固定导航栏）

---

## 页面结构总览

> **说明**：单页落地页，六大横向全屏模块，锚点导航滚动切换

**页面文件**: `HomePage.tsx`

| 区块名称 | 锚点 | 区块说明 |
|---------|------|---------|
| Cover 封面页 | `#cover` | 全屏Hero封面，超大标题 + 人物信息 + 核心能力弹窗卡片 + 黑紫色蒸汽动态视觉 |
| About Me 个人介绍 | `#about` | 个人形象照 + 自我介绍 + MY EXPERTISE / MY SERVICES 双子板块 |
| My Approach 工作理念 | `#approach` | 金句大标题 + 三大工作原则卡片（设计方法论） |
| Result & Growth 数据成果 | `#results` | 量化增长数据可视化 + Key Metrics 说明文字 |
| Experience & Process 项目经验+工作流程 | `#experience` | 5-1 项目案例卡片网格 + 5-2 四步闭环工作流程 |
| Work with Me 联系页 | `#contact` | 合作邀约大标题 + 联系方式（电话/邮箱/社交账号） |

---

## 页面布局建议

- **布局模式**: 单页纵向滚动 + 横向全屏模块 —— 用户需求明确为"六大横向全屏模块，从上至下依次滚动"
- **视觉重心**: 内容 —— 每个模块以独立视觉主题呈现，版心最大 1700px 居中，两侧留呼吸空间
- **结果承载区**: 不适用（展示型落地页，无输入输出流）
- **关键布局约束**:
  - 顶部固定导航栏，全程悬浮
  - 右下角固定联系按钮（悬浮，点击滚动至 `#contact`）
  - 每个模块占满视口高度（100vh），形成全屏分屏滚动感
  - 版心容器 `max-width: 1700px; margin: 0 auto;`

---

## 导航配置

- **导航布局**: Topbar（顶部固定，透明背景随滚动渐变）
- **导航项**:

| 导航文字 | 锚点 |
|---------|------|
| Cover | `#cover` |
| About Me | `#about` |
| Approach | `#approach` |
| Results | `#results` |
| Experience | `#experience` |
| Contact | `#contact` |

> **补充说明**: 当前板块滚动到视口时导航项高亮；右下角固定悬浮联系按钮独立于导航，点击跳转到 `#contact`

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| 设计师基础信息 | demo-mock | `src/data/designer.ts` 导出设计师个人信息对象（姓名、英文名、岗位、经验、擅长方向、工具技能等） | ✅ 本身就是 mock |
| 项目案例数据 | demo-mock | `src/data/projects.ts` 导出项目案例数组（每张图片为占位图 URL，预留替换接口） | ✅ 本身就是 mock |
| 数据成果指标 | demo-mock | `src/data/metrics.ts` 导出量化数据对象（互动率、粉丝增长、触达提升及说明文字） | ✅ 本身就是 mock |
| 工作流程步骤 | demo-mock | `src/data/workProcess.ts` 导出四步流程数组 | ✅ 本身就是 mock |
| 联系方式 | demo-mock | `src/data/contact.ts` 导出电话、邮箱、社交账号 | ✅ 本身就是 mock |
| 个人形象照/项目图片 | demo-mock | 使用占位图服务（如 `picsum.photos` 或纯色渐变占位块），预留 props 接口方便替换真实图片 | ✅ 占位图即 mock |

> 注：本需求为纯展示型作品集官网，无用户输入、无文件上传、无真实 API 调用、无持久化需求，全部数据为静态展示，均为 demo-mock 类型。

---

## 功能列表

### 全局功能

- **顶部导航锚点跳转**:
  - 点击导航项平滑滚动到对应模块
  - 滚动时自动检测当前视口模块，高亮对应导航项
  - 导航栏随滚动从透明渐变到半透明暗色背景

- **右下角固定联系按钮**:
  - 悬浮固定于页面右下角
  - 点击平滑滚动至 `#contact` 联系页模块
  - hover 微动效（缩放 + 光晕）

- **滚动渐入动画**:
  - 各模块内容在进入视口时触发渐入动画
  - 使用 `IntersectionObserver` 检测可见性
  - 动效克制优雅（淡入 + 轻微上移），持续 600ms 以内

---

### 模块1: Cover 封面页（`#cover`）

- **页面目标**: 第一时间展示身份、岗位、核心能力，一句话概括个人核心价值
- **功能点**:
  - **超大标题展示**: "Portfolio" 超大粗体标题，黑紫色蒸汽风格视觉效果（可使用 CSS 渐变 + 文字蒙版或 SVG 蒸汽纹理）
  - **人物信息展示**: 姓名黄韵麟（Willing）+ 岗位视觉设计师 + 核心业务标签（品牌视觉/文创IP/新媒体/AI创意等）
  - **Slogan 展示**: "通过策略与内容搭建品牌"
  - **模拟电脑弹窗卡片**: 列出核心能力三项——内容策略、内容创作、数据复盘，带轻微悬浮动效
  - **动态视觉背景**: 黑紫色蒸汽风格动态背景（CSS 渐变动画 + 粒子/光晕效果），营造科技感氛围

---

### 模块2: About Me 个人介绍（`#about`）

- **页面目标**: 讲清个人背景、工作方向、可提供的设计服务，建立设计师人物画像
- **功能点**:
  - **个人形象照展示**: 左侧（或上方）人物照片占位图，预留替换接口
  - **自我介绍文本**: 简短身份定位 + 服务范围概述
  - **MY EXPERTISE 子板块**: 专业能力列表（3年+经验、5个擅长方向、3个工具技能、3项精通能力），以标签/图标卡片形式呈现
  - **MY SERVICES 子板块**: 服务范围列表（5项服务），以卡片形式展示

---

### 模块3: My Approach 工作理念（`#approach`）

- **页面目标**: 输出完整设计思考逻辑，体现顶层思考框架而非单纯执行
- **功能点**:
  - **金句大标题**: "Strategy first, content second / 策略先行，内容其次"，大字号跨栏展示
  - **三大工作原则卡片**: 理解品牌受众、定制沟通方式、完整内容产出逻辑，每张卡片含图标 + 标题 + 简述
  - **卡片 hover 微动效**: 轻微上浮 + 边框发光 + 内阴影变化，保持克制科技感

---

### 模块4: Result & Growth 数据成果（`#results`）

- **页面目标**: 用真实量化数据证明设计业务产出效果
- **功能点**:
  - **三大核心指标展示**: 互动率 +120%、粉丝增长 +80%、触达提升 +60%，大号数字 + 进度条/环形图可视化
  - **数字递增动画**: 滚动到视口时，数字从 0 递增到目标值（使用 `requestAnimationFrame` 缓动）
  - **Key Metrics 说明文字**: 每项指标下方配简要说明，解释数据背景与业务价值
  - **数据可视化辅助**: 使用进度条 / 环形图 / 柱状图等轻量图形增强视觉表现力

---

### 模块5: Experience & Process（`#experience`）

- **页面目标**: 展示落地实操案例，同时体现全链路设计闭环思维
- **功能点**:
  - **5-1 MY EXPERIENCE 项目案例网格**:
    - 大卡片阵列展示项目案例图片（占位图）
    - 每张卡片标注平台类型标签（如"品牌视觉"/"新媒体"/"文创IP"等）
    - **项目卡片 hover 预览**: 鼠标悬停时浮层展示项目简要信息（项目名、时间、角色、简述），带过渡动效
    - 预留图片替换接口，方便后续上传真实项目图
  - **5-2 WORK PROCESS 工作流程**:
    - 四步闭环流程卡片：Research 调研 → Planning 策划 → Execution 执行 → Optimization 优化复盘
    - 卡片间用箭头/连线体现递进关系
    - 每张卡片含编号、标题、简短说明

---

### 模块6: Work with Me 联系页（`#contact`）

- **页面目标**: 降低对接门槛，访客可直接获取全部联系方式
- **功能点**:
  - **合作邀约大标题**: 大视觉吸引标题 + 合作邀约话术（如"期待与你一起打造有影响力的品牌视觉"）
  - **联系方式展示**: 电话、邮箱、社交账号（微信/站酷/Behance 等），以图标 + 文字形式排列
  - **整屏收尾设计**: 黑紫色蒸汽风格视觉收尾，与封面呼应形成闭环

---

## 组件化拆分建议

> 供代码结构参考，支持后续迭代优化

```
src/
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx          # 顶部导航栏
│   │   └── FloatingContact.tsx # 右下角固定联系按钮
│   ├── sections/
│   │   ├── CoverSection.tsx    # 模块1 封面
│   │   ├── AboutSection.tsx    # 模块2 关于我
│   │   ├── ApproachSection.tsx # 模块3 工作理念
│   │   ├── ResultsSection.tsx  # 模块4 数据成果
│   │   ├── ExperienceSection.tsx # 模块5 项目经验
│   │   └── ContactSection.tsx  # 模块6 联系页
│   └── ui/
│       ├── ProjectCard.tsx     # 项目卡片组件
│       ├── MetricCard.tsx      # 数据指标卡片
│       ├── ServiceCard.tsx     # 服务卡片
│       └── ProcessStep.tsx     # 流程步骤卡片
├── data/
│   ├── designer.ts             # 设计师基础信息
│   ├── projects.ts             # 项目案例数据
│   ├── metrics.ts              # 数据成果指标
│   ├── services.ts             # 服务列表
│   ├── workProcess.ts          # 工作流程步骤
│   └── contact.ts              # 联系方式
├── hooks/
│   ├── useScrollSpy.ts         # 滚动监听当前板块
│   ├── useCountUp.ts           # 数字递增动画
│   └── useIntersectionObserver.ts # 元素可见性检测
└── App.tsx
```

---

## 视觉规范摘要

- **主色调**: 暗色基底（深灰/近黑）+ 黑紫色蒸汽渐变（主视觉色）
- **风格关键词**: 高级、克制、科技感、蒸汽波、数字化商务质感
- **版心**: 最大宽度 1700px，居中对齐
- **动效原则**: 克制优雅，卡片 hover 微动效，数字递增，滚动渐入
- **响应式**: PC 端优先，移动端其次适配（模块堆叠排列）
- **图片占位**: 个人形象照和项目案例图使用占位图，预留 props 接口便于替换

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Free Direction —— 用户提供完整需求文档与风格关键词，无参考截图或参考站，按产品语义自主建立视觉系统。
- **核心情绪 / 应用类型**: 暗色基底的设计师个人作品集网站，求职导向，兼具科技感与专业克制。
- **独特记忆点**: 黑紫色蒸汽晕染 + 模拟电脑弹窗卡片，作为贯穿全站点的视觉符号，既体现视觉设计师的创意身份，又保持求职场景的专业质感。

## 2. Art Direction

- **方向名**: Dark Vapor Editorial
- **Design Style**: 暗黑蒸汽波 + 瑞士编辑排版 —— 暗色基底营造沉浸展览感，蒸汽紫渐变作为创意情绪出口，网格排版保证求职专业度与可读性。
- **DNA 参数**: 圆角 subtle（`rounded-md`） / 阴影 layered（内发光 + 柔和投影） / 间距 spacious（`gap-6 / p-8`） / 字体方向 display 用压缩粗黑体 + body 用现代无衬线 / 装饰手法 紫色蒸汽渐变、细描边弹窗、噪点纹理叠层。
- **应用类型**: Landing —— 全屏横向模块滚动，强叙事节奏。

## 3. Color System

**色彩关系**: 深空黑底 + 蒸汽紫主色 + 同色系紫灰辅助层 + 近白高对比正文
**配色设计理由**: 暗色基底让作品图片成为主角，蒸汽紫作为创意识别锚点只用于 CTA、标题强调与装饰晕染，中性紫灰承担卡片与边界层级，整体克制不花哨。
**主色推导**: 主色取自"黑紫色蒸汽风格"需求，取 HSL 色相 270° 附近的中高饱和紫，明度控制在 60% 左右，在深黑底上既有识别度又不刺眼，适合长时间浏览作品集。
**使用比例**: 70% 深色中性 / 20% 紫灰辅助层 / 10% 蒸汽紫主色；主色只用于 CTA、关键标题字、装饰晕染与 hover 高光，不同时铺满按钮、tab、icon、边框与链接。

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(250 15% 6%) | 深空黑底，带极微紫调，避免纯黑的生硬 |
| card | `--card` | `bg-card` | hsl(250 12% 10%) | 略亮于背景的卡片面，承载内容 |
| text | `--foreground` | `text-foreground` | hsl(240 10% 95%) | 近白正文，保证深色底高对比可读 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(245 8% 60%) | 紫灰色辅助文字，弱但清晰 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(272 78% 62%) | 蒸汽紫主色，品牌识别与主行动 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(250 20% 98%) | 主色上的纯白文字 |
| accent | `--accent` | `bg-accent` | hsl(265 30% 16%) | 深紫灰辅助底，hover / focus / 选中态 |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(260 15% 80%) | accent 上的次亮文字 |
| border | `--border` | `border-border` | hsl(255 15% 20%) | 深紫灰边界，结构分隔弱存在感 |

**语义色提示**: 数据增长用青紫色系 hsl(200 70% 65%)（bg: hsl(200 40% 12%) / border: hsl(200 50% 30%) / text: hsl(200 70% 70%)），与主紫色温邻近不冲突；成功/警告/错误在本作品集场景暂不强制，若需使用则饱和度对齐 primary ±10%。

## 4. 字体与节奏

- **font-display**: Space Grotesk —— 几何感无衬线，字宽微压缩，科技感与现代设计气质契合视觉设计师身份。
- **font-body**: Noto Sans SC —— 中文正文清晰可读，笔画均匀，在深色背景下不发虚。
- **字号**: H1 text-6xl ~ text-7xl（超大 Portfolio 标题）；H2 text-3xl ~ text-4xl；H3 text-xl ~ text-2xl；body text-base；muted text-sm。
- **圆角**: 小（subtle）—— `rounded-md` 为主，卡片与按钮统一，保持科技硬朗感；弹窗小卡片可加 1px 细描边增强模拟窗口感。

## 5. 全局布局契约

- **Reference Layout Use**: 按需求结构推导，六大模块竖向全屏滚动。
- **Page / Section Order**: Cover → About Me → My Approach → Result&Growth → My Experience + Work Process → Work with Me，共 6 个锚点区块。
- **Standard Content Zone**: `max-w-[1700px] mx-auto`，按需求指定版心宽度。
- **Shell / Frame Alignment**: 顶部导航与内容区同宽对齐，导航内边距与内容区 padding 一致。
- **Padding & Rhythm**: `px-6 md:px-10 lg:px-16 py-16 md:py-24`，区块间保持大留白节奏，每屏约占 90-100vh。
- **Full-bleed Zones**: Hero 背景蒸汽层、章节装饰渐变可 `w-full` 溢出内容区，内部文字与卡片仍受 `max-w-[1700px]` 约束。
- **Local Narrowing**: About Me 正文、联系页文案可在容器内收窄至 `max-w-2xl`，控制阅读行长。
- **Overflow Strategy**: 项目卡片横向滚动在移动端启用 `overflow-x-auto`，桌面端保持网格布局。
- **Flexibility Boundary**: 允许移动端调整 padding、卡片列数与字号；全局 max-width、主色、圆角系统、阴影语言不可变更。

## 6. 视觉与动效

- **装饰**: 紫色蒸汽晕染光斑 + 细描边模拟窗口 + 极细微噪点纹理叠层。
- **阴影/边界**: 中 —— 卡片用 `shadow-lg` 柔和投影 + 内发光描边，hover 时紫色内发光增强。
- **动效**: 克制 —— 滚动渐入（opacity + translateY 20px）、卡片 hover 微上浮 + 紫色描边高亮、数字递增动画、蒸汽背景缓慢呼吸漂移动效，整体 300-500ms ease-out。

## 7. 组件原则

- 导航锚点当前态用紫色文字 + 底部 2px 紫线，其余用 muted 色。
- 卡片统一基础态：`bg-card border border-border rounded-md`，hover 态：`border-primary/40 shadow-[0_0_30px_hsl(272_78%_62%_/_0.15)]`。
- 按钮：Primary 实色紫底白字 + hover 微亮；Outline 紫描边 + 透明底 + hover 填 accent 底；Ghost 纯文字 + hover 紫字。
- 模拟弹窗卡片：顶部加 24px 标题栏（三个小圆点 + 标题文字），1px border，强化电脑窗口隐喻。
- 所有交互元素必须有 `:focus-visible` 紫色外发光描边。

## 8. Image Direction

- **Image Role**: Hero 背景氛围图 / 个人形象照 / 项目案例缩略图 / 章节装饰视觉
- **Image Art Direction**: Hero 背景为抽象黑紫色蒸汽流动画面，深黑底中上部有柔和紫雾晕开，带细微颗粒噪点，光线从中心向四周弥散，情绪神秘而高级，不作为信息载体只营造氛围；个人形象照为暗调人像，侧光打亮面部轮廓，背景深紫渐变，人物衣着简约专业；项目案例图为设计作品展示截图或海报，统一暗色调处理，边缘带微弱紫色反光描边。
- **Image Prompt Keywords**: dark purple vapor, abstract smoke gradient, deep black background, subtle grain noise, soft purple glow, editorial atmosphere, cinematic side lighting, minimalist portrait, design portfolio mockup, neon purple rim light
- **Image Avoidance**: 避免通用商务素材图库人物、避免高饱和赛博霓虹堆砌、避免无意义抽象几何渐变、避免白底产品图风格、避免过度 PSD 合成感。

## 9. Anti-patterns

- **Purple everywhere**: 蒸汽紫铺满按钮、标题、边框、图标、链接，导致视觉疲劳；严格按 10% 比例收回到 CTA、标题强调与装饰晕染。
- **Template portfolio drift**: 回到默认白底 + 大图 + 卡片瀑布流的模板感；坚持暗色基底 + 蒸汽紫符号 + 编辑排版的独特识别。
- **Over-animated vapor**: 蒸汽背景动效过快或幅度过大，干扰内容阅读；动效保持缓慢呼吸节奏，opacity 变化控制在 10% 以内。
- **Invisible focus**: 深色主题下 hover 做了但 focus-visible 缺失，键盘用户无法定位；统一紫色外发光作为 focus 态。
- **Mono weight typography**: 全页只用一种字重，缺乏层级张力；display 用 700 粗体、标题用 600、正文用 400、muted 用 300，建立清晰排版节奏。
- **Card chaos**: 项目卡片尺寸、圆角、内边距不统一，视觉杂乱；所有卡片共享同一套圆角、边框与间距 DNA。