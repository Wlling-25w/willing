import { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { Hexagon, Camera, Zap, ArrowRight } from 'lucide-react';

const BASE_IMG = 'https://picsum.photos/seed/ai-creative-base/1920/1080';
const REVEAL_IMG = 'https://picsum.photos/seed/ai-creative-reveal/1920/1080';

const titleContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
};

const titleWord = {
  hidden: { opacity: 0, y: 60, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

const specItems = [
  { label: 'Model', value: 'Midjourney V6 + SD XL' },
  { label: 'Style', value: 'Cyberpunk / Steamwave' },
  { label: 'Output', value: '4K / WebP' },
  { label: 'Tools', value: 'PS / AI / ComfyUI' },
];

const iconButtons = [
  { icon: Hexagon, label: 'Series' },
  { icon: Camera, label: 'Gallery' },
  { icon: Zap, label: 'Process' },
];

export default function SpotlightHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [spotlightSize, setSpotlightSize] = useState(260);
  const [isMobile, setIsMobile] = useState(false);

  // 响应式聚光灯大小
  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      if (w <= 480) {
        setSpotlightSize(120);
        setIsMobile(true);
      } else if (w <= 768) {
        setSpotlightSize(160);
        setIsMobile(true);
      } else {
        setSpotlightSize(260);
        setIsMobile(false);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    setPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  }, []);

  const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX, e.clientY);
  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const maskStyle = {
    WebkitMaskImage: `radial-gradient(circle ${spotlightSize}px at ${pos.x}% ${pos.y}%, black 0%, black 40%, rgba(0,0,0,0.85) 60%, rgba(0,0,0,0.5) 75%, rgba(0,0,0,0.15) 88%, transparent 100%)`,
    maskImage: `radial-gradient(circle ${spotlightSize}px at ${pos.x}% ${pos.y}%, black 0%, black 40%, rgba(0,0,0,0.85) 60%, rgba(0,0,0,0.5) 75%, rgba(0,0,0,0.15) 88%, transparent 100%)`,
    transition: isMobile ? 'none' : 'mask-image 0.08s ease-out, -webkit-mask-image 0.08s ease-out',
  } as React.CSSProperties;

  return (
    <section
      ref={containerRef}
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
      className="relative w-full min-h-[75vh] md:min-h-[80vh] overflow-hidden bg-background cursor-none md:cursor-none"
    >
      {/* Base image layer (底层 - 默认显示) */}
      <motion.div
        initial={{ scale: 1.18, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0"
      >
        <Image
          src={BASE_IMG}
          alt="AI Creative - Base"
          className="w-full h-full object-cover"
        />
        {/* 紫色色调叠加 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(10, 8, 20, 0.55) 0%, rgba(30, 10, 60, 0.35) 100%)',
          }}
        />
      </motion.div>

      {/* Reveal image layer (顶层 - 聚光灯揭示) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          ...maskStyle,
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
        }}
      >
        <motion.div
          initial={{ scale: 1.18, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="absolute inset-0"
        >
          <Image
            src={REVEAL_IMG}
            alt="AI Creative - Reveal"
            className="w-full h-full object-cover"
          />
          {/* 高对比紫色色调 */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(20, 8, 40, 0.25) 0%, rgba(60, 20, 100, 0.2) 100%)',
              mixBlendMode: 'multiply',
            }}
          />
          {/* 紫色边缘光效 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: 'inset 0 0 120px rgba(157, 78, 221, 0.3)',
            }}
          />
        </motion.div>
      </div>

      {/* 暗角遮罩 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(10, 8, 20, 0.55) 100%)',
        }}
      />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background via-transparent to-background/40" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-background/70 via-transparent to-transparent" />

      {/* 扫描线叠层 */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(199, 125, 255, 0.5) 0px, rgba(199, 125, 255, 0.5) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* 左上角标识 */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="absolute top-28 left-8 md:left-16 z-20 flex items-center gap-2"
      >
        <div className="w-8 h-px bg-primary/60" />
        <span className="text-xs font-mono tracking-[0.3em] text-purple-200/80">
          AI LAB · EXPERIMENT
        </span>
      </motion.div>

      {/* 右上角页码 */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.25, duration: 0.6 }}
        className="absolute top-28 right-8 md:right-16 z-20 flex items-baseline gap-1"
      >
        <span className="text-4xl md:text-5xl font-black text-purple-100/70 font-mono">
          04
        </span>
        <span className="text-xs font-mono text-purple-300/60">/ 09</span>
      </motion.div>

      {/* 主内容区 */}
      <div className="relative z-10 w-full max-w-[1700px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 pt-32 md:pt-40 pb-16 min-h-[75vh] md:min-h-[80vh] flex flex-col justify-between">
        <div className="grid grid-cols-12 gap-6 items-start">
          {/* 左侧：大标题 + 描述 + 图标按钮 */}
          <div className="col-span-12 lg:col-span-7 space-y-8">
            <motion.h1
              variants={titleContainer}
              initial="hidden"
              animate="visible"
              className="text-[clamp(2.5rem,8vw,7rem)] font-black leading-[0.85] tracking-tighter"
            >
              <motion.span
                variants={titleWord}
                className="block bg-gradient-to-r from-purple-200 via-purple-300 to-primary bg-clip-text text-transparent"
              >
                AI CREATIVE //
              </motion.span>
              <motion.span variants={titleWord} className="block text-foreground">
                VISUAL
              </motion.span>
              <motion.span
                variants={titleWord}
                className="block text-foreground/90"
              >
                EXPERIMENT
              </motion.span>
            </motion.h1>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.6 }}
              className="space-y-3"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                AI创意视觉实验
              </h2>
              <p className="text-base md:text-lg text-purple-200/70 max-w-xl leading-relaxed">
                基于 Midjourney + SD 的概念视觉实验系列，探索 AI 生成工具与传统视觉设计的融合边界，探索人机协作的创意可能。
              </p>
            </motion.div>

            {/* 圆形图标按钮 */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.75 }}
              className="flex items-center gap-4"
            >
              {iconButtons.map((btn, i) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={btn.label}
                    className="group relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                    style={{
                      background: 'rgba(10, 8, 20, 0.58)',
                      backdropFilter: 'blur(12px)',
                      WebkitBackdropFilter: 'blur(12px)',
                      border: '1px solid rgba(199, 125, 255, 0.2)',
                    }}
                  >
                    <Icon className="size-5 text-purple-200 group-hover:text-primary transition-colors" />
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-mono text-purple-300/60 tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {btn.label.toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          </div>

          {/* 右侧：规格参数卡 */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-12 md:col-span-6 lg:col-span-5"
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: 'rgba(10, 8, 20, 0.58)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(199, 125, 255, 0.12)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 20px 60px -10px rgba(0, 0, 0, 0.5)',
              }}
            >
              {/* 顶部栏 */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-purple-400/10">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                </div>
                <span className="text-[10px] font-mono text-purple-300/60 tracking-wider">
                  OPERATIVE SPECS
                </span>
              </div>

              {/* 规格列表 */}
              <div className="p-4 space-y-0">
                {specItems.map((item, i) => (
                  <div
                    key={item.label}
                    className={`flex items-center justify-between gap-4 py-2.5 ${
                      i < specItems.length - 1
                        ? 'border-b border-purple-400/5'
                        : ''
                    }`}
                  >
                    <span className="text-[10px] font-mono text-purple-300/60 tracking-wider shrink-0">
                      {item.label.toUpperCase()}
                    </span>
                    <span className="text-sm text-purple-100 text-right">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* 底部：产品卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.9, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 max-w-md"
        >
          <div
            className="flex items-center gap-4 p-4 rounded-2xl"
            style={{
              background: 'rgba(10, 8, 20, 0.58)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(199, 125, 255, 0.12)',
            }}
          >
            <div
              className="w-[86px] h-[86px] shrink-0 rounded-xl overflow-hidden border border-purple-400/20"
            >
              <Image
                src={REVEAL_IMG}
                alt="AI Vision Frame"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="text-[10px] font-mono text-primary tracking-wider">
                CR-01
              </div>
              <h3 className="text-sm font-bold text-foreground truncate">
                AI VISION FRAME
              </h3>
              <p className="text-xs text-purple-200/60 line-clamp-2">
                AI驱动的视觉框架实验系列
              </p>
            </div>
            <button
              type="button"
              className="shrink-0 px-3 py-2 text-xs rounded-lg bg-primary/10 text-primary border border-primary/30 hover:bg-primary hover:text-primary-foreground transition-all duration-300 flex items-center gap-1.5"
            >
              查看作品
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* 鼠标聚光灯跟随提示（仅桌面） */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-20 items-center gap-3"
      >
        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        <span className="text-xs font-mono text-purple-300/60 tracking-widest">
          MOVE TO EXPLORE · 移动鼠标探索
        </span>
      </motion.div>
    </section>
  );
}
