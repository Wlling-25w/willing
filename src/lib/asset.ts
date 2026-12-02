import { resolveAppUrl as platformAssetUrl } from '@lark-apaas/client-toolkit-lite';

/**
 * 资源地址解析：
 * - 妙搭运行时：交给平台 resolveAppUrl（内部会带 CDN 版本段）
 * - 静态托管构建（VITE_ASSET_BASE 存在时）：指向绝对资源地址
 */
const OVERRIDE = (import.meta.env.VITE_ASSET_BASE as string | undefined)?.replace(/\/+$/, '') ?? '';

export const assetUrl = (path: string) =>
  OVERRIDE ? `${OVERRIDE}/${String(path).replace(/^\/+/, '')}` : platformAssetUrl(path);

/** 站点同源绝对路径（如 /spark/... 视频）；静态托管时可通过 VITE_SITE_ORIGIN 指向源站 */
const ORIGIN = ((import.meta.env.VITE_SITE_ORIGIN as string | undefined) ?? '').replace(/\/+$/, '');
export const siteUrl = (path: string) => `${ORIGIN}/${String(path).replace(/^\/+/, '')}`;
