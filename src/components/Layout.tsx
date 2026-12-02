import { useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';

const SITE_TITLE = '黄韵麟 · AIGC设计师 / 视觉设计师 作品集';
const SITE_DESCRIPTION =
  '展示 AIGC设计师 / 视觉设计师 黄韵麟的专业背景、设计理念、量化成果与过往项目案例，方便访客充分了解能力并快速对接合作。';

function ensureMetaDescription() {
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'description');
    document.head.appendChild(meta);
  }
  return meta as HTMLMetaElement;
}

function applySeo() {
  if (document.title !== SITE_TITLE) {
    document.title = SITE_TITLE;
  }
  const meta = ensureMetaDescription();
  if (meta.content !== SITE_DESCRIPTION) {
    meta.content = SITE_DESCRIPTION;
  }
}

export const Layout = () => {
  const observerRef = useRef<MutationObserver | null>(null);

  useEffect(() => {
    // 初次写入
    applySeo();

    // 监听 head 变化，一旦被外部改回就重新写入
    let isApplying = false;
    const observer = new MutationObserver(() => {
      if (isApplying) return; // 自己写的那次不处理，避免死循环
      isApplying = true;
      applySeo();
      // 用微任务让出，确保下一轮监听前标志已复位
      queueMicrotask(() => {
        isApplying = false;
      });
    });

    observer.observe(document.head, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });

    observerRef.current = observer;

    // 兜底：3 秒内再强制校验一次，防止平台异步注入覆盖
    const timers = [500, 1500, 3000].map((delay) =>
      window.setTimeout(() => {
        isApplying = true;
        applySeo();
        queueMicrotask(() => {
          isApplying = false;
        });
      }, delay),
    );

    return () => {
      observer.disconnect();
      observerRef.current = null;
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  return <Outlet />;
};
