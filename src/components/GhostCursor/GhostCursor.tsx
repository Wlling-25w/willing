import { useEffect, useMemo, useRef } from 'react';
import { logger } from '@lark-apaas/client-toolkit-lite';
import './GhostCursor.css';

interface GhostCursorProps {
  className?: string;
  style?: React.CSSProperties;
  trailLength?: number;
  inertia?: number;
  grainIntensity?: number;
  bloomStrength?: number;
  bloomRadius?: number;
  bloomThreshold?: number;
  brightness?: number;
  color?: string;
  mixBlendMode?: string | null;
  edgeIntensity?: number;
  maxDevicePixelRatio?: number;
  targetPixels?: number;
  fadeDelayMs?: number;
  fadeDurationMs?: number;
  zIndex?: number;
  idleOpacity?: number;
}

/**
 * hex → rgb (0-1)
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16) / 255,
        g: parseInt(result[2], 16) / 255,
        b: parseInt(result[3], 16) / 255,
      }
    : { r: 0.78, g: 0.49, b: 1.0 };
}

// ==================== Canvas 2D 烟雾拖尾 ====================
function createCanvas2DRenderer(
  host: HTMLDivElement,
  color: string,
  trailLength: number,
  inertia: number,
  idleOpacity: number,
  fadeDelay: number,
  fadeDuration: number,
  brightness: number,
  mixBlendMode: string | null | undefined,
): () => void {
  logger.info('GhostCursor: 初始化 Canvas 2D 渲染器');

  const canvas = document.createElement('canvas');
  canvas.style.pointerEvents = 'none';
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  if (mixBlendMode) canvas.style.mixBlendMode = String(mixBlendMode);
  host.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    logger.warn('GhostCursor: Canvas 2D 也不可用，显示静态渐变');
    host.style.background =
      'radial-gradient(ellipse at 50% 50%, rgba(199, 125, 255, 0.4) 0%, rgba(139, 92, 246, 0.25) 35%, transparent 70%)';
    return () => {};
  }

  let active = true;
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  // 初始位置在画面中央
  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetX = 0.5;
  let targetY = 0.5;
  let velocityX = 0;
  let velocityY = 0;
  let pointerActive = true;
  let lastMoveTime = performance.now();
  let fadeOpacity = 1.0;
  const initTime = performance.now();

  // 拖尾历史
  const maxTrail = Math.max(8, Math.floor(trailLength / 2));
  const trail: { x: number; y: number }[] = [];
  for (let i = 0; i < maxTrail; i++) {
    trail.push({ x: 0.5, y: 0.5 });
  }

  const resize = () => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // 先给个初始尺寸，避免首帧 0x0
  const initialRect = host.getBoundingClientRect();
  if (initialRect.width > 0 && initialRect.height > 0) {
    width = initialRect.width;
    height = initialRect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const rgb = hexToRgb(color);
  const r = Math.round(rgb.r * 255);
  const g = Math.round(rgb.g * 255);
  const b = Math.round(rgb.b * 255);

  // 绘制单个有机烟雾团（带噪声扰动边缘）
  const drawSmokeBlob = (
    cx: number,
    cy: number,
    radius: number,
    alpha: number,
    t: number,
  ) => {
    // 多正弦叠加模拟有机流动
    const noiseOffset =
      Math.sin(t * 0.8 + cx * 0.01) * 0.15 +
      Math.cos(t * 1.2 + cy * 0.013) * 0.12 +
      Math.sin(t * 0.5 + (cx + cy) * 0.008) * 0.1;

    const actualRadius = Math.max(1, radius * (1 + noiseOffset));

    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, actualRadius);
    gradient.addColorStop(
      0,
      `rgba(${r}, ${g}, ${b}, ${alpha * 0.85 * brightness})`,
    );
    gradient.addColorStop(
      0.3,
      `rgba(${r}, ${g}, ${b}, ${alpha * 0.55 * brightness})`,
    );
    gradient.addColorStop(
      0.6,
      `rgba(${r}, ${g}, ${b}, ${alpha * 0.25 * brightness})`,
    );
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, actualRadius, 0, Math.PI * 2);
    ctx.fill();
  };

  let rafId: number | null = null;

  const animate = () => {
    if (!active) return;
    rafId = requestAnimationFrame(animate);
    const now = performance.now();
    const t = (now - initTime) / 1000;

    if (pointerActive) {
      velocityX = targetX - mouseX;
      velocityY = targetY - mouseY;
      mouseX += velocityX * 0.15;
      mouseY += velocityY * 0.15;
      fadeOpacity = Math.min(1, fadeOpacity + 0.05);
    } else {
      // 惯性滑行
      velocityX *= inertia;
      velocityY *= inertia;
      mouseX += velocityX;
      mouseY += velocityY;

      // 淡出到 idleOpacity
      const timeSinceInit = now - initTime;
      const effectiveDelay = timeSinceInit < 3000 ? 3000 : fadeDelay;
      const dt = now - lastMoveTime;
      if (dt > effectiveDelay) {
        const k = Math.min(1, (dt - effectiveDelay) / fadeDuration);
        fadeOpacity = Math.max(idleOpacity, 1 - k);
      }
    }

    // 边界约束
    mouseX = Math.max(0.05, Math.min(0.95, mouseX));
    mouseY = Math.max(0.05, Math.min(0.95, mouseY));

    // 更新拖尾数组
    trail.unshift({ x: mouseX, y: mouseY });
    if (trail.length > maxTrail) trail.pop();

    // 清屏
    if (width > 0 && height > 0) {
      ctx.clearRect(0, 0, width, height);

      // 拖尾（从旧到新）
      for (let i = trail.length - 1; i >= 1; i--) {
        const p = trail[i];
        const ageRatio = 1 - i / trail.length;
        const easedRatio = Math.pow(ageRatio, 1.8);
        const alpha = easedRatio * 0.28 * fadeOpacity;
        const radius =
          Math.min(width, height) * 0.22 * (0.5 + easedRatio * 0.7);
        drawSmokeBlob(p.x * width, p.y * height, radius, alpha, t + i * 0.3);
      }

      // 主烟雾团
      const mainRadius = Math.min(width, height) * 0.3;
      drawSmokeBlob(
        mouseX * width,
        mouseY * height,
        mainRadius,
        fadeOpacity * brightness * 0.45,
        t,
      );
    }

    rafId = requestAnimationFrame(animate);
  };

  logger.info('GhostCursor: Canvas 2D 渲染循环已启动');

  // 指针移动事件（绑定到 window，保证全屏跟随）
  let rafPending = false;
  let pendingX = 0.5;
  let pendingY = 0.5;
  const onPointerMove = (e: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pendingX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pendingY = Math.max(
      0,
      Math.min(1, 1 - (e.clientY - rect.top) / rect.height),
    );
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      targetX = pendingX;
      targetY = pendingY;
      pointerActive = true;
      lastMoveTime = performance.now();
    });
  };

  let stopTimer: ReturnType<typeof setTimeout> | null = null;
  const onMoveWithStop = (e: PointerEvent) => {
    onPointerMove(e);
    if (stopTimer) clearTimeout(stopTimer);
    stopTimer = setTimeout(() => {
      pointerActive = false;
      lastMoveTime = performance.now();
    }, 300);
  };

  window.addEventListener('pointermove', onMoveWithStop, { passive: true });

  return () => {
    active = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMoveWithStop);
    if (stopTimer) clearTimeout(stopTimer);
    ro.disconnect();
    if (canvas.parentElement) canvas.parentElement.removeChild(canvas);
    logger.info('GhostCursor: Canvas 2D 已销毁');
  };
}

// ==================== 主组件 ====================
const GhostCursor = ({
  className,
  style,
  trailLength = 50,
  inertia = 0.5,
  brightness = 1,
  color = '#B497CF',
  mixBlendMode = 'screen',
  fadeDelayMs,
  fadeDurationMs,
  zIndex = 10,
  idleOpacity = 0.25,
  // 以下参数保留给 WebGL 版，Canvas 2D 不使用
  grainIntensity: _grainIntensity = 0.05,
  bloomStrength: _bloomStrength = 0.1,
  bloomRadius: _bloomRadius = 1.0,
  bloomThreshold: _bloomThreshold = 0.025,
  edgeIntensity: _edgeIntensity = 0,
  maxDevicePixelRatio: _maxDevicePixelRatio = 0.5,
  targetPixels: _targetPixels,
}: GhostCursorProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const isTouch = useMemo(
    () =>
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0),
    [],
  );

  const fadeDelay = fadeDelayMs ?? (isTouch ? 500 : 1500);
  const fadeDuration = fadeDurationMs ?? (isTouch ? 1000 : 2000);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    // 触屏设备直接禁用，不初始化渲染器
    if (isTouch) return;

    const cleanup = createCanvas2DRenderer(
      host,
      color,
      trailLength,
      inertia,
      idleOpacity,
      fadeDelay,
      fadeDuration,
      brightness,
      mixBlendMode,
    );

    return cleanup;
  }, [
    trailLength,
    inertia,
    fadeDelay,
    fadeDuration,
    isTouch,
    color,
    brightness,
    mixBlendMode,
    idleOpacity,
  ]);

  const mergedStyle = useMemo(
    () => ({ zIndex, ...style }),
    [zIndex, style],
  );

  return (
    <div
      ref={containerRef}
      className={`ghost-cursor ${className ?? ''}`}
      style={mergedStyle}
    />
  );
};

export default GhostCursor;
