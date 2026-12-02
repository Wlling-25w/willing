import { motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, useEffect, useCallback } from 'react';
import { MOCK_DESIGNER } from '@/data/designer';
import { Image } from '@/components/ui/image';
import { bannerImages } from '@lark-apaas/client-toolkit-lite';
import GhostCursor from '@/components/GhostCursor/GhostCursor';
import Ferrofluid from '@/components/Ferrofluid/Ferrofluid';
import Lanyard from '@/components/Lanyard/Lanyard';
import { assetUrl } from '@/lib/asset';

const HERO_BG = bannerImages.minimalismBannerImg1;
const HERO_VIDEO = assetUrl('/portfolio/videos/video-home.mp4');
const HERO_VIDEO_MOBILE = assetUrl('/portfolio/videos/video-home-mobile.mp4');

const titleContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};

const titleItem = {
  hidden: { opacity: 0, y: 60, filter: 'blur(12px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export default function CoverSection() {
  const designer = MOCK_DESIGNER;
  const reduceMotion = useReducedMotion();

  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false); // 默认优先加载视频，失败时降级到Canvas粒子
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  // 手机端：关闭 3D 工牌、流体背景与视频，改用静态卡面，保证流畅与完整显示
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Array<{
    x: number; y: number; vx: number; vy: number;
    size: number; alpha: number; color: string;
  }>>([]);
  const animFrameRef = useRef<number>(0);

  // 强制视频静音（兼容所有浏览器，确保 autoplay 正常工作）
  useEffect(() => {
    try {
      const probe = document.createElement('canvas');
      const gl =
        probe.getContext('webgl2') ||
        probe.getContext('webgl') ||
        probe.getContext('experimental-webgl');
      setWebglReady(!!gl);
    } catch {
      setWebglReady(false);
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.volume = 0;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
  }, []);

  // Hero视频 IntersectionObserver：离开视口暂停，回到视口恢复
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(video);
    return () => {
      io.disconnect();
    };
  }, [videoError]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsCompact(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Canvas 蒸汽粒子动画（视频不可用时的动态背景替代）
  const initParticles = useCallback((w: number, h: number) => {
    const count = Math.floor((w * h) / 18000);
    const colors = ['#9D4EDD', '#C77DFF', '#7B2CBF', '#E0AAFF'];
    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.2 - Math.random() * 0.4,
      size: 1 + Math.random() * 2.5,
      alpha: 0.15 + Math.random() * 0.35,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    initParticles(w, h);

    const animate = () => {
      ctx.clearRect(0, 0, w, h);

      // 绘制光晕
      const gradient = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, Math.max(w, h) * 0.5);
      gradient.addColorStop(0, 'rgba(157, 78, 221, 0.08)');
      gradient.addColorStop(0.5, 'rgba(123, 44, 191, 0.04)');
      gradient.addColorStop(1, 'rgba(10, 10, 15, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);

      // 绘制粒子
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      initParticles(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [initParticles]);

  const handleVideoCanPlay = () => {
    setVideoLoaded(true);
  };

  const handleVideoError = () => {
    setVideoError(true);
  };

  return (
    <section
      id="cover"
      className="relative min-h-[100svh] md:min-h-screen w-full flex items-center overflow-hidden"
    >
      {/* 展示字体：Poppins ExtraBold（首屏大标题专用） */}
      <style>{`@font-face{font-family:'Portfolio Display';src:url('${assetUrl(
        '/fonts/poppins-800.woff2'
      )}') format('woff2');font-weight:800;font-style:normal;font-display:swap}`}</style>

      {/* 视频背景层（最底层，加载失败则隐藏） */}
      {!videoError && (
        <video
          key={isCompact ? 'hero-m' : 'hero-d'}
          ref={videoRef}
          className="absolute inset-0 z-0 w-full h-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={HERO_BG}
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          onCanPlay={handleVideoCanPlay}
          onError={handleVideoError}
          style={{
            filter: 'hue-rotate(285deg) saturate(0.7) brightness(0.8) contrast(1.05)',
          }}
        >
          <source src={isCompact ? HERO_VIDEO_MOBILE : HERO_VIDEO} type="video/mp4" />
        </video>
      )}



      {/* Canvas 蒸汽粒子动态层（视频不可用时的动态背景，或视频之上叠加增强氛围）；手机端关闭以省电 */}
      {!isCompact && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-[1] w-full h-full pointer-events-none"
          style={{ mixBlendMode: 'screen' }}
        />
      )}

      {/* Background image base */}
      <div
        className="absolute inset-0 z-0 transition-opacity duration-700"
        style={{ opacity: !videoLoaded || videoError ? 1 : 0 }}
      >
        <Image
          src={HERO_BG}
          alt="Hero Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-background/50" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      </div>

      {/* 磨砂玻璃层：视频之上、内容之下，毛玻璃虚化压暗，底部120px渐隐过渡 */}
      <div
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          WebkitBackdropFilter: 'blur(9px) saturate(108%)',
          backdropFilter: 'blur(9px) saturate(108%)',
          background:
            'linear-gradient(to bottom, rgba(12, 7, 30, 0.22) 0%, rgba(12, 7, 30, 0.22) calc(100% - 120px), transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, black 0%, black calc(100% - 120px), transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, black 0%, black calc(100% - 120px), transparent 100%)',
        }}
      />

      {/* 磨砂质感层（淡紫渐变叠加，让边缘更自然） */}
      <div
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(20, 10, 40, 0.18) 0%, rgba(28, 12, 55, 0.14) 45%, rgba(30, 15, 60, 0.12) 100%)',
        }}
      />

      {/* 紫色渐变蒙版 */}
      <div
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 30%, rgba(139, 92, 246, 0.04) 0%, transparent 60%), linear-gradient(to bottom, rgba(10, 10, 15, 0.2) 0%, transparent 20%, transparent 80%, rgba(10, 10, 15, 0.35) 100%)',
        }}
      />

      {/* 底部渐变过渡层：首屏画面渐隐到页面背景色，与下一屏无缝衔接 */}
      <div
        className="absolute inset-x-0 bottom-0 z-[7] h-[26vh] md:h-[30vh] pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(14, 12, 19, 0) 0%, rgba(14, 12, 19, 0.22) 24%, rgba(14, 12, 19, 0.55) 48%, rgba(14, 12, 19, 0.85) 70%, #0e0d12 88%, #0e0d12 100%)',
        }}
      />

      {/* Frosted glass background layer */}
      <div className={`absolute inset-0 z-[3] overflow-hidden ${isCompact ? 'opacity-45' : ''}`}>
        <div className="absolute top-[15%] left-[10%] w-[500px] h-[500px] bg-primary/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[20%] right-[15%] w-[600px] h-[600px] bg-purple-400/20 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-[40%] left-[40%] w-[400px] h-[400px] bg-violet-500/15 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '0.8s' }} />
      </div>

      {/* Ferrofluid（桌面端 WebGL 流体背景；手机端关闭） */}
      {!isCompact && (
      <Ferrofluid
        colors={['#7B2CBF', '#9D4EDD', '#C77DFF']}
        speed={0.5}
        scale={1.2}
        turbulence={1.2}
        glow={2.5}
        flowDirection="down"
        opacity={0.8}
        mixBlendMode="screen"
        mouseInteraction={true}
        mouseStrength={1.5}
        mouseRadius={0.3}
        zIndex={3}
      />
      )}

      {/* GhostCursor（桌面端光标光效；手机端关闭） */}
      {!isCompact && (
      <GhostCursor
        color="#C77DFF"
        brightness={0.8}
        bloomStrength={0.12}
        bloomRadius={1.2}
        trailLength={60}
        inertia={0.6}
        idleOpacity={0.08}
        mixBlendMode="screen"
        zIndex={4}
        grainIntensity={0.04}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.4 }}
      />
      )}

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {/* 顶部标识（桌面端左右分布，移动端仅左侧标识，页码移到Eyebrow行） */}
      <div className="absolute top-20 md:top-28 left-6 md:left-12 right-6 md:right-12 z-20 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-px bg-primary/60" />
          <span className="text-[10px] md:text-xs font-mono tracking-[0.3em] text-muted-foreground">
            PORTFOLIO · 01
          </span>
        </div>
        <div className="hidden md:flex items-baseline gap-1">
          <span className="text-4xl font-black text-foreground/80 font-mono">01</span>
          <span className="text-xs font-mono text-muted-foreground">/ 04</span>
        </div>
      </div>

      {/* 主内容区：Grid 分栏布局 */}
      <div className="relative z-20 w-full max-w-[1700px] mx-auto px-6 md:px-12 pt-28 md:pt-24">
        <div className="grid grid-cols-12 gap-8 items-end">
          {/* 左侧：主标题 + 人物信息 + Slogan */}
          <div className="col-span-12 lg:col-span-8 space-y-10">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
                <span className="text-[10px] md:text-xs font-mono tracking-[0.3em] text-primary/90 uppercase truncate">
                  AIGC Designer · AIGC设计师  /  Visual Designer · 视觉设计师
                </span>
              </div>
              {/* 移动端：页码放在 Eyebrow 行右侧，避免与顶部标识重叠 */}
              <div className="flex md:hidden items-baseline gap-1 shrink-0">
                <span className="text-xl font-black text-foreground/70 font-mono">01</span>
                <span className="text-[10px] font-mono text-muted-foreground">/ 04</span>
              </div>
            </motion.div>

            {/* 大标题：逐行上拉 + 模糊淡入 */}
            <motion.h1
              variants={titleContainer}
              initial="hidden"
              animate="visible"
              className="text-[clamp(3rem,11vw,9rem)] leading-[0.85] tracking-[-0.015em]"
              style={{
                fontFamily: "'Portfolio Display', 'Poppins', 'Inter', sans-serif",
                fontWeight: 800,
              }}
            >
              <motion.span
                variants={titleItem}
                className="block bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(96deg, #F8F6FD 0%, #DCD2F7 30%, #A98FF0 65%, #8B6BDD 100%)',
                  WebkitBackgroundClip: 'text',
                }}
              >
                Port
              </motion.span>
              <motion.span
                variants={titleItem}
                className="block bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(96deg, #8B6BDD 0%, #A98FF0 35%, #DDD4F8 70%, #F8F6FD 100%)',
                  WebkitBackgroundClip: 'text',
                }}
              >
                folio
              </motion.span>
              <motion.span
                variants={titleItem}
                className="block text-xl md:text-2xl font-light text-muted-foreground mt-4 tracking-[0.3em]"
              >
                作 品 集
              </motion.span>
            </motion.h1>

            {/* 姓名 + Slogan */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.6 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-baseline gap-4">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  {designer.name}
                </h2>
                <span className="text-muted-foreground font-mono">
                  / {designer.englishName}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-0.5 rounded-full text-sm text-primary/90 font-medium border border-primary/25 bg-primary/[0.08]">
                    AIGC 设计师
                  </span>
                  <span className="px-3 py-0.5 rounded-full text-sm text-foreground/70 font-medium border border-white/10 bg-white/[0.03]">
                    视觉设计师
                  </span>
                </div>
              </div>
            </motion.div>

            {/* 核心业务标签 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6 }}
              className="flex flex-wrap gap-2"
            >
              {designer.coreCompetencies.map((tag, i) => (
                <span
                  key={tag}
                  className="px-4 py-1.5 text-sm rounded-full text-foreground/75 border border-white/10 bg-[rgba(12_8_28_0.75)] backdrop-blur-sm"
                  style={{ transitionDelay: `${i * 50}ms` }}
                >
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>

          {/* 右侧：3D 挂绳工牌 */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-12 lg:col-span-4 relative"
          >
            <div className="relative h-[440px] sm:h-[520px] lg:h-[660px] w-full">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(58% 46% at 50% 40%, rgba(124, 77, 255, 0.20) 0%, rgba(124, 77, 255, 0) 72%)',
                }}
              />
              {webglReady && !isCompact ? (
                <Lanyard
                  frontImage={assetUrl('/portfolio/id-card-front-v2.png')}
                  backImage={assetUrl('/portfolio/id-card-back.png')}
                  size={0.74}
                  strapLength={0.34}
                  strapColor="#241b3d"
                  strapWidth={0.6}
                  metal="silver"
                  finish="glossy"
                  cornerRadius={0.2}
                  cardColor="#100c1a"
                  anchor="center"
                  gravity={1}
                  damping={0.72}
                  elasticity={0.5}
                  breeze={0.26}
                />
              ) : (
                /* 无 WebGL 环境降级：静态工牌 + 轻微摆动 */
                <div className="absolute inset-0 flex items-start justify-center pt-2">
                  <div className="lanyard-fallback-swing flex flex-col items-center">
                    <div
                      className="w-6 h-16 sm:w-7 sm:h-20 rounded-b-[2px]"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(58,44,88,0.95) 0%, rgba(40,30,64,0.95) 100%)',
                        boxShadow: '0 0 24px rgba(124,77,255,0.18)',
                      }}
                    />
                    <div className="w-9 h-2 rounded-sm bg-gradient-to-b from-zinc-300 to-zinc-500 shadow" />
                    <div
                      className="mt-[3px] w-[220px] sm:w-[290px] rounded-[12px] overflow-hidden"
                      style={{
                        boxShadow:
                          '0 30px 60px -18px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.08)',
                      }}
                    >
                      <img
                        src={assetUrl('/portfolio/id-card-front-v2.png')}
                        alt="Willing Wong 工牌"
                        className="w-full h-auto block"
                      />
                    </div>
                  </div>
                </div>
              )}
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 text-center">
                <span className="text-[10px] font-mono tracking-[0.28em] text-foreground/30">
                  DRAG · FLIP
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 底部 Portfolio 大字作为视觉锚点 */}
      <div className="absolute bottom-0 left-0 right-0 z-[5] pointer-events-none overflow-hidden">
        <div className="max-w-[1700px] mx-auto px-5 sm:px-8 md:px-12">
          <h2 className="text-[clamp(5rem,20vw,18rem)] font-black leading-[0.75] tracking-tighter text-foreground/[0.04] select-none">
            PORTFOLIO
          </h2>
        </div>
      </div>

      {/* 底部紫色渐变过渡 */}
      <div
        className="absolute bottom-0 left-0 right-0 z-[6] pointer-events-none"
        style={{
          height: '220px',
          background:
            'linear-gradient(to bottom, transparent 0%, rgba(10, 10, 15, 0.5) 40%, rgba(10, 10, 15, 0.95) 100%)',
        }}
      />
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 z-[6] pointer-events-none"
        style={{
          width: '80%',
          height: '280px',
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(157, 78, 221, 0.2) 0%, rgba(123, 44, 191, 0.08) 40%, transparent 70%)',
        }}
      />

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
        className="absolute bottom-10 left-6 md:left-12 z-20 flex items-center gap-3"
      >
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.35em]">
          SCROLL
        </span>
        <div className="relative w-20 h-px bg-white/12 overflow-hidden">
          <motion.div
            animate={reduceMotion ? undefined : { x: ['-100%', '340%'] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-primary to-transparent"
          />
        </div>
      </motion.div>
    </section>
  );
}
