# 黄韵麟 Willing Wong · 个人作品集

AIGC 设计师 / 视觉设计师作品集站点。

- 线上地址：https://4ks4w6xc23n65.doubaoapps.com/app/app_17dwmhf0zru
- 技术栈：React 19 + TypeScript + Vite + Tailwind CSS v4 + framer-motion
- 路由：react-router-dom（BrowserRouter），详情页 `/project/:id`

## 主要模块

- 首屏 `CoverSection`：AIGC 视频背景 + 3D 工牌
- 关于我 `AboutSection`：证件照、技能进度、工具列表
- 项目经验 `ExperienceSection`：CircularGallery 弧形画廊（6 个项目、分类筛选、自动滑动）
- 项目详情 `ProjectDetailPage`：206 件海报物料分组画廊
- 联系我 `ContactSection`：电话 / 邮箱 / 微信二维码

## 本地开发

```bash
pnpm install
pnpm dev
```

## 说明

作品图片与视频体积较大（约 600MB），未纳入本仓库，线上由 CDN 托管；
仓库内的 `src/lib/asset.ts` 统一处理资源地址，`VITE_ASSET_BASE` 可在静态托管时指向资源 CDN。
