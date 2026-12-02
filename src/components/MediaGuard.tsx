import { useEffect } from 'react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit-lite';

const SAVE_TIP = '本站作品仅供浏览，请勿下载';

export default function MediaGuard() {
  useEffect(() => {
    // 1. 拦截右键菜单（图片 / 视频 / data-protected 元素）
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      const tag = target.tagName;
      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'AUDIO' || target.closest('[data-protected="true"]')) {
        e.preventDefault();
        logger.info('MediaGuard: contextmenu blocked on', tag);
      }
    };

    // 2. 拦截图片拖拽
    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target?.tagName === 'IMG') {
        e.preventDefault();
      }
    };

    // 3. 拦截 Ctrl+S / Cmd+S
    const handleKeyDown = (e: KeyboardEvent) => {
      const isSave = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's';
      if (isSave) {
        e.preventDefault();
        toast.info(SAVE_TIP, {
          duration: 2000,
          position: 'bottom-center',
        });
        logger.info('MediaGuard: Ctrl+S blocked');
      }
    };

    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('dragstart', handleDragStart, true);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('dragstart', handleDragStart, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}
