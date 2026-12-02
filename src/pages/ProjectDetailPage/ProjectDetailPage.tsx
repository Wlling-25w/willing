import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  User,
  Wrench,
  Grid3X3,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  Play,
  Loader2,
  Volume2,
  VolumeX,
  VideoOff,
} from 'lucide-react';
import {
  MOCK_PROJECTS,
  PROJECT_CATEGORY_COLORS,
  type IProject,
  type IGalleryItem,
  type IGalleryGroup,
  type IVideoClip,
} from '@/data/projects';
import { Image } from '@/components/ui/image';
import Navbar from '@/components/Navbar';
import FloatingContact from '@/components/FloatingContact';
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage';
import Scanner from '@/components/Scanner/Scanner';
import BorderGlow from '@/components/BorderGlow/BorderGlow';
import VideoPlayer from '@/components/VideoPlayer';
import MediaGuard from '@/components/MediaGuard';
import { logger } from '@lark-apaas/client-toolkit-lite';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore - JSX component without types
import CircularCarousel from '@/components/CircularCarousel.jsx';
import { UniversalLink } from '@lark-apaas/client-toolkit-lite';
import { assetUrl } from '@/lib/asset';

const DETAIL_SECTIONS = [
  { key: 'background', label: '项目背景' },
  { key: 'goal', label: '设计目标' },
  { key: 'approach', label: '设计思路' },
  { key: 'process', label: '项目成果' },
] as const;

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const project = useMemo<IProject | undefined>(
    () => MOCK_PROJECTS.find((p) => p.id === id),
    [id],
  );

  const { prevProject, nextProject } = useMemo(() => {
    const idx = MOCK_PROJECTS.findIndex((p) => p.id === id);
    if (idx === -1) return { prevProject: null, nextProject: null };
    const prev = idx > 0 ? MOCK_PROJECTS[idx - 1] : MOCK_PROJECTS[MOCK_PROJECTS.length - 1];
    const next = idx < MOCK_PROJECTS.length - 1 ? MOCK_PROJECTS[idx + 1] : MOCK_PROJECTS[0];
    return { prevProject: prev, nextProject: next };
  }, [id]);

  // Lightbox 灯箱状态
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  // 分组图片渐进展示：默认每组先渲染 8 张，避免一次性挂载数百张图
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const toggleGroup = useCallback((gid: string) => {
    setExpandedGroups((prev) => ({ ...prev, [gid]: !prev[gid] }));
  }, []);

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const goPrevImage = useCallback(() => {
    if (lightboxIndex === null || !project) return;
    setLightboxIndex((prev) =>
      prev === null ? null : prev === 0 ? project.galleryImages.length - 1 : prev - 1,
    );
  }, [lightboxIndex, project]);

  const goNextImage = useCallback(() => {
    if (lightboxIndex === null || !project) return;
    setLightboxIndex((prev) =>
      prev === null ? null : prev === project.galleryImages.length - 1 ? 0 : prev + 1,
    );
  }, [lightboxIndex, project]);

  // Lightbox 键盘导航 + 锁定滚动
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goPrevImage();
      if (e.key === 'ArrowRight') goNextImage();
    };
    window.addEventListener('keydown', onKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = originalOverflow;
    };
  }, [lightboxIndex, closeLightbox, goPrevImage, goNextImage]);

  // 进入详情页时滚动到顶部
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  if (!project) {
    return <NotFoundPage />;
  }

  const catColor = PROJECT_CATEGORY_COLORS[project.category];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navbar />
      <FloatingContact />
      <MediaGuard />

      {/* Scanner 背景层 */}
      <div className="hidden md:block fixed top-0 left-0 right-0 h-[700px] pointer-events-none opacity-40 z-0">
        <Scanner
          color1="#7B2CBF"
          color2="#C77DFF"
          color3="#E0AAFF"
          opacity={0.25}
          brightness={0.6}
          glow={0.1}
          vignette={0.4}
          scanDirection="vertical"
          speed={0.4}
          bandDensity={13}
          mouseInteraction={false}
        />
        {/* 底部渐隐过渡 */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>

      <main className="relative">
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className={`relative w-full overflow-hidden ${
            project.id === '7'
              ? 'md:max-h-[75vh] aspect-auto bg-card/30'
              : 'aspect-[4/5] md:aspect-[16/9] max-h-[85vh] md:max-h-[80vh]'
          }`}
        >
          {/* 桌面端：背景图 + overlay 文字 */}
          <div className={`hidden md:flex w-full items-center justify-center ${
            project.id === '7' ? 'h-[70vh] py-8' : 'h-full'
          }`}>
            <Image
              src={project.heroImage}
              alt={project.name}
              className={project.id === '7'
                ? 'max-w-full max-h-full object-contain drop-shadow-2xl'
                : 'w-full h-full object-cover'
              }
            />
          </div>

          {/* 移动端：竖版海报单独展示 */}
          <div className={`md:hidden flex w-full items-start justify-center ${
            project.id === '7' ? 'pt-24 pb-6' : 'h-full'
          }`}>
            {project.id === '7' ? (
              <div className="relative max-h-[50vh] w-full flex items-center justify-center">
                <Image
                  src={project.heroImage}
                  alt={project.name}
                  className="max-w-[60%] max-h-[50vh] object-contain drop-shadow-2xl rounded-lg"
                />
                {/* 柔和光晕背景 */}
                <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-background/60 pointer-events-none" />
              </div>
            ) : (
              /* 手机端：完整展示封面（contain），用同一张图放大虚化作底，避免裁切丢内容 */
              <div className="relative w-full h-full">
                <Image
                  src={project.heroImage}
                  alt=""
                  aria-hidden
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45"
                />
                <Image
                  src={project.heroImage}
                  alt={project.name}
                  className="relative w-full h-full object-contain"
                />
              </div>
            )}
          </div>

            {/* 移动端顶部渐隐，避免海报 logo 与导航重叠 */}
            <div className="md:hidden absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-background via-background/75 to-transparent pointer-events-none" />
            {/* Gradient overlays（移动端加强，保证标题可读） */}
            <div className="md:hidden absolute inset-0 bg-gradient-to-t from-background via-background/85 to-transparent" />
            <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
            <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-transparent" />

            {/* Hero content */}
            <div className={`absolute md:inset-0 md:flex md:items-end ${
              project.id === '7' ? 'relative md:absolute' : 'absolute inset-0 flex items-end'
            }`}>
              <div className={`w-full ${
                project.id === '7' 
                  ? 'px-6 md:px-10 lg:px-16 pb-8 md:pb-20 max-w-[1700px] mx-auto' 
                  : 'max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16 pb-12 md:pb-20'
              }`}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="max-w-3xl space-y-4"
                >
                  {/* Breadcrumb / 返回 */}
                  <button
                    type="button"
                    onClick={() => navigate('/#experience')}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <ArrowLeft className="size-4" />
                    返回作品列表
                  </button>

                  {/* Category + meta */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full ${catColor.bg} ${catColor.text}`}
                    >
                      {project.categoryLabel}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Calendar className="size-3.5" />
                      {project.date}
                    </span>
                  </div>

                  {/* Title */}
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-tight">
                    {project.name}
                  </h1>

                  {/* Description */}
                  <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                    {project.description}
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.section>

        {/* 项目信息 + 详细描述 */}
        <section className="relative w-full py-14 md:py-20">
          <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12">
              {/* 左侧：项目信息栏 */}
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-1 space-y-6"
              >
                <BorderGlow
                  className="rounded-2xl p-6 space-y-6"
                  backgroundColor="hsl(250 12% 10%)"
                  borderRadius={16}
                  glowColor="280 80 70"
                  glowIntensity={0.8}
                  colors={['#7B2CBF', '#9D4EDD', '#C77DFF']}
                >
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      项目名称
                    </p>
                    <p className="text-lg font-bold">{project.name}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      分类
                    </p>
                    <span
                      className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${catColor.bg} ${catColor.text}`}
                    >
                      {project.categoryLabel}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Calendar className="size-3.5" />
                      项目时间
                    </p>
                    <p className="text-sm">{project.date}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <User className="size-3.5" />
                      我的角色
                    </p>
                    <p className="text-sm">{project.role}</p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Wrench className="size-3.5" />
                      使用工具
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.tools.map((tool) => (
                        <span
                          key={tool}
                          className="px-2.5 py-1 text-xs rounded-lg bg-muted text-muted-foreground border border-border/50"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </BorderGlow>
              </motion.aside>

              {/* 右侧：详细描述 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="lg:col-span-3 space-y-10"
              >
                {DETAIL_SECTIONS.map((sec, i) => (
                  <motion.div
                    key={sec.key}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                    className="space-y-3"
                  >
                    <h2 className="text-sm font-semibold text-primary uppercase tracking-[0.2em]">
                      {sec.label}
                    </h2>
                    <p className="text-base md:text-lg text-foreground/90 leading-relaxed">
                      {project[sec.key]}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* 项目5：AI影视动画视频展示 */}
        {project.id === '5' && (
          <section className="relative w-full py-14 md:py-20">
            <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.7 }}
              >
                <VideoPlayer
                  src={assetUrl('/portfolio/project5/astronaut-drawing.mp4')}
                  poster={assetUrl('/portfolio/project5/xp-video-cover.png')}
                  title="星空梦想 · 宇航员绘画动画"
                  description="30 秒 3D 卡通宇航员绘画动画短片，温暖治愈的创作场景，作为 XPPen 品牌 IP 动画短片的创意探索。"
                  tags={['3D动画', 'IP形象', '品牌短片']}
                  duration="30s"
                />
              </motion.div>
            </div>
          </section>
        )}

        {/* 项目7：环形3D旋转轮播 */}
        {project.id === '7' && (
          <section className="relative w-full py-14 md:py-20 bg-card/20">
            <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6 }}
                className="text-center mb-8"
              >
                <h2 className="text-2xl md:text-4xl font-black tracking-tight mb-2">
                  节日海报 · 旋转展示
                </h2>
                <p className="text-sm text-muted-foreground">
                  拖拽旋转 · 点击查看 · 悬停暂停
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.8, delay: 0.1 }}
                style={{
                  width: '100%',
                  height: '560px',
                  position: 'relative',
                }}
                className="md:[height:760px]"
              >
                <CircularCarousel
                  items={project.galleryImages
                    .filter((_: IGalleryItem, i: number, arr: IGalleryItem[]) => i % Math.ceil(arr.length / 24) === 0)
                    .map((item) => ({
                    src: item.src,
                    title: item.title,
                    subtitle: '节日海报',
                  }))}
                  preset="cylinder"
                  intro="rise"
                  cardWidth={typeof window !== 'undefined' && window.innerWidth < 768 ? 180 : 260}
                  aspectRatio={0.46}
                  gap={30}
                  speed={10}
                  autoplay="drift"
                  direction="left"
                  draggable={true}
                  captions={true}
                  fadeColor="#0A0A0F"
                  depthFade={0.7}
                  cornerRadius={16}
                  focusOnClick={true}
                />
              </motion.div>
            </div>
          </section>
        )}

        {/* 项目8：AI视频竖屏网格 */}
        {project.videoClips && project.videoClips.length > 0 && (
          <VideoGridSection clips={project.videoClips} title={project.id === '10' ? '产品短片' : '视频作品'} />
        )}

        {/* 项目10：海报-物料 按色系分组展示 */}
        {project.id === '10' && project.galleryGroups && project.galleryGroups.length > 0 && (
          <section className="relative w-full py-14 md:py-20 bg-card/30">
            <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6 }}
                className="flex items-center gap-4 mb-10"
              >
                <Grid3X3 className="size-5 text-primary" />
                <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                  项目作品展示
                </h2>
                <span className="text-xs font-mono text-muted-foreground tracking-widest">
                  GALLERY ·{' '}
                  {project.id === '10'
                    ? project.galleryGroups.reduce((n: number, g: IGalleryGroup) => n + g.images.length, 0)
                    : project.galleryImages.length}{' '}
                  PCS
                </span>
                <div className="flex-1 h-px bg-border" />
              </motion.div>

              {/* 色系快速导航 */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mb-6 flex gap-2 md:gap-3 items-center overflow-x-auto md:flex-wrap md:overflow-visible pb-1 md:pb-0 [-webkit-overflow-scrolling:touch]"
              >
                  <span className="text-sm text-muted-foreground mr-1 shrink-0">
                  {project.galleryGroups.reduce((n: number, g: IGalleryGroup) => n + g.images.length, 0)} 件海报物料 ·{' '}
                  {project.galleryGroups.filter((g: IGalleryGroup) => g.id !== 'long-infographic').length} 个主题 · 十二生肖 ·{' '}
                  {String(project.galleryGroups.filter((g: IGalleryGroup) => g.id === 'long-infographic').reduce((n: number, g: IGalleryGroup) => n + g.images.length, 0)).padStart(1, '0')} 组长图
                </span>
                {project.galleryGroups.map((group: IGalleryGroup) => (
                  <UniversalLink
                    key={group.id}
                    to={`#group-${group.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(`group-${group.id}`)?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }}
                    className={`group shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border bg-background/50 hover:border-primary/40 hover:text-foreground transition-all duration-300 text-sm ${
                      group.id === 'long-infographic'
                        ? 'border-primary/50 text-primary/90 hover:text-primary'
                        : group.id === 'zodiac-2025'
                          ? 'border-[#C9A227]/40 text-[#C9A227]/90 hover:text-[#C9A227]'
                          : 'border-border/60 text-muted-foreground'
                    }`}
                  >
                    <span
                      className="size-2.5 rounded-full shrink-0 transition-transform duration-300 group-hover:scale-125"
                      style={{ backgroundColor: group.color }}
                    />
                    <span>{group.name}</span>
                    <span className="text-xs font-mono text-muted-foreground/60">
                      {String(group.images.length).padStart(2, '0')}
                    </span>
                  </UniversalLink>
                ))}
              </motion.div>

              {/* 各主题分组（前8组首图跨2列） */}
              <div className="space-y-10 md:space-y-16">
                {project.galleryGroups
                  .filter((g: IGalleryGroup) => g.id !== 'long-infographic')
                  .map((group: IGalleryGroup, gi: number) => (
                  <motion.div
                    key={group.id}
                    id={`group-${group.id}`}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.35 }}
                    className="scroll-mt-24"
                    style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 900px' } as React.CSSProperties}
                  >
                    {/* 分组标题 */}
                    <div className="flex items-center gap-3 mb-4 md:mb-6">
                      <span
                        className="w-1 h-6 rounded-full shrink-0"
                        style={{ backgroundColor: group.color }}
                      />
                      <h3 className="text-base md:text-xl font-bold tracking-wide" style={{ fontFamily: 'Georgia, serif' }}>
                        {group.name}
                        <span className="ml-3 text-sm font-mono text-muted-foreground font-normal">
                          · {String(group.images.length).padStart(2, '0')}
                        </span>
                      </h3>
                      <div className="flex-1 h-px bg-border/40" />
                    </div>

                    {/* 生肖组说明文字 */}
                    {group.id === 'zodiac-2025' && (
                      <p className="text-sm text-muted-foreground mb-5 -mt-1">
                        2026 丙午马年 · 十二生肖定制海报 · A4 2480×3507
                      </p>
                    )}

                    {/* 组内4列等高网格：每张按原始比例完整展示，不做跨列放大与裁切 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 items-start">
                      {(expandedGroups[group.id] ? group.images : group.images.slice(0, 8)).map((item: IGalleryItem, ii: number) => {
                        const globalIndex = project.galleryImages.findIndex(
                          (img) => img.src === item.src,
                        );
                        if (item.isLong) {
                          return (
                            <LongImageCard
                              key={item.src}
                              item={item}
                              index={ii}
                              globalIndex={globalIndex}
                              groupColor={group.color}
                              labelText={group.name}
                              onOpen={() => globalIndex >= 0 && openLightbox(globalIndex)}
                            />
                          );
                        }
                        return (
                          <div
                            key={item.src}
                            className="group relative flex flex-col overflow-hidden bg-card/40 rounded-xl md:rounded-2xl border border-white/5 md:hover:border-primary/40 md:hover:shadow-[0_0_30px_hsl(272_78%_62%_/_0.2)] transition-colors duration-300 cursor-zoom-in [transform:translateZ(0)]"
                            onClick={() => globalIndex >= 0 && openLightbox(globalIndex)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                if (globalIndex >= 0) openLightbox(globalIndex);
                              }
                            }}
                            aria-label={`查看大图：${item.title}`}
                          >
                            <div className={`relative w-full overflow-hidden bg-background/40 ${item.ratio || 'aspect-[3/4]'}`}>
                              <Image
                                src={item.src}
                                alt={item.title}
                                loading="lazy"
                                decoding="async"
                                className={`w-full h-full [transform:translateZ(0)] ${item.isLong ? 'object-contain' : 'object-cover'}`}
                              />
                              {/* 右上角放大图标 */}
                              <div className="hidden md:flex absolute top-3 right-3 size-8 rounded-full bg-background/60 backdrop-blur-[8px] border border-white/10 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <ZoomIn className="size-4 text-foreground" />
                              </div>
                              {/* 色系角标 */}
                              <div
                                className="hidden md:inline-flex absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-medium border border-white/10 backdrop-blur-[8px]"
                                style={{ backgroundColor: `${group.color}30`, color: '#fff' }}
                              >
                                {group.name}
                              </div>
                              {/* 长图角标 */}
                              {item.isLong && (
                                <div className="hidden md:inline-flex absolute top-3 right-12 px-2 py-0.5 rounded-full text-[10px] font-medium border border-primary/30 bg-primary/40 text-white backdrop-blur-[12px]">
                                  长图
                                </div>
                              )}
                            </div>
                            {/* 图注：固定在图下方，不遮挡画面 */}
                            <div className="flex items-center justify-between gap-2 px-3 py-2 md:px-4 md:py-2.5 border-t border-white/5">
                              <span className="text-xs md:text-sm font-medium text-foreground/90 truncate">
                                {item.title}
                              </span>
                              <span className="text-[10px] md:text-xs text-muted-foreground shrink-0">
                                {group.name}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {group.images.length > 8 && (
                      <div className="mt-5 flex justify-center">
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.id)}
                          className="px-6 py-2.5 rounded-full border border-border/60 bg-background/60 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                        >
                          {expandedGroups[group.id]
                            ? '收起'
                            : `展开全部 ${group.images.length} 张`}
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* 长图推文 · 独立区块（第9组）*/}
              {(() => {
                const longGroup = project.galleryGroups.find(
                  (g: IGalleryGroup) => g.id === 'long-infographic',
                );
                if (!longGroup || longGroup.images.length === 0) return null;
                return (
                  <motion.div
                    id="group-long-infographic"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="scroll-mt-24 mt-14 md:mt-16"
                    style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 1600px' } as React.CSSProperties}
                  >
                    {/* 分组标题 */}
                    <div className="flex items-center gap-3 mb-3">
                      <span
                        className="w-1 h-6 rounded-full shrink-0"
                        style={{ backgroundColor: longGroup.color }}
                      />
                      <h3
                        className="text-lg md:text-xl font-bold tracking-wide"
                        style={{ fontFamily: 'Georgia, serif' }}
                      >
                        长图合集
                        <span className="ml-3 text-sm font-mono text-muted-foreground font-normal">
                          · {String(longGroup.images.length).padStart(2, '0')}
                        </span>
                      </h3>
                      <div className="flex-1 h-px bg-border/40" />
                    </div>
                    {/* 说明文字 */}
                    <p className="text-sm text-muted-foreground mb-6">
                      由切片整合成的完整长图 · 上下滑动查看全篇
                    </p>

                    {/* 长图卡片网格：PC 3列 / 平板 2列 / 手机 1列 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                      {(expandedGroups[longGroup.id] ? longGroup.images : longGroup.images.slice(0, 4)).map((item: IGalleryItem, ii: number) => {
                        const globalIndex = project.galleryImages.findIndex(
                          (img) => img.src === item.src,
                        );
                        return (
                          <LongImageCard
                            key={item.src}
                            item={item}
                            index={ii}
                            globalIndex={globalIndex}
                            groupColor={longGroup.color}
                            onOpen={() => globalIndex >= 0 && openLightbox(globalIndex)}
                          />
                        );
                      })}
                    </div>
                    {longGroup.images.length > 4 && (
                      <div className="mt-5 flex justify-center">
                        <button
                          type="button"
                          onClick={() => toggleGroup(longGroup.id)}
                          className="px-6 py-2.5 rounded-full border border-border/60 bg-background/60 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                        >
                          {expandedGroups[longGroup.id]
                            ? '收起'
                            : `展开全部 ${longGroup.images.length} 张`}
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })()}

              {/* Lightbox 灯箱 */}
              {lightboxIndex !== null && project && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="fixed inset-0 z-[100] bg-[rgba(8_5_20_0.96)] backdrop-blur-[8px] flex items-center justify-center p-4 md:p-10"
                  onClick={closeLightbox}
                >
                  {/* 关闭按钮 */}
                  <button
                    type="button"
                    onClick={closeLightbox}
                    className="absolute top-6 right-6 z-10 size-10 rounded-full bg-card/80 backdrop-blur-[8px] border border-border hover:border-primary/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="关闭"
                  >
                    <X className="size-5" />
                  </button>

                  {/* 上一张 */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goPrevImage();
                    }}
                    className="absolute left-4 md:left-8 z-10 size-11 md:size-12 rounded-full bg-[rgba(12_8_28_0.85)] backdrop-blur-[8px] border border-border hover:border-primary/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="上一张"
                  >
                    <ChevronLeft className="size-6" />
                  </button>

                  {/* 下一张 */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goNextImage();
                    }}
                    className="absolute right-4 md:right-8 z-10 size-11 md:size-12 rounded-full bg-[rgba(12_8_28_0.85)] backdrop-blur-[8px] border border-border hover:border-primary/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="下一张"
                  >
                    <ChevronRight className="size-6" />
                  </button>

                  {/* 图片容器 */}
                  <motion.div
                    key={lightboxIndex}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className={`relative rounded-2xl overflow-hidden shadow-2xl shadow-primary/10 ${
                      project.galleryImages[lightboxIndex].isSuperLong
                        ? 'w-full max-w-[900px] max-h-[85vh] overflow-y-auto flex items-start justify-center'
                        : project.galleryImages[lightboxIndex].isLong
                          ? 'w-full max-w-[900px] max-h-[85vh] overflow-y-auto flex items-start justify-center'
                          : 'max-w-[90vw] max-h-[80vh]'
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Image
                      src={project.galleryImages[lightboxIndex].src}
                      alt={project.galleryImages[lightboxIndex].title}
                      className={`${
                        project.galleryImages[lightboxIndex].isSuperLong
                          ? 'w-full max-w-[900px] h-auto object-contain'
                          : project.galleryImages[lightboxIndex].isLong
                            ? 'w-full max-w-[900px] h-auto object-contain'
                            : 'max-w-[90vw] max-h-[80vh] object-contain'
                      }`}
                    />
                    {/* 图片标题 */}
                    <div className="absolute bottom-0 left-0 right-0 px-6 py-4 bg-gradient-to-t from-background/80 to-transparent">
                      <p className="text-base font-medium text-foreground">
                        {project.galleryImages[lightboxIndex].title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {lightboxIndex + 1} / {project.galleryImages.length}
                      </p>
                            </div>
                          </motion.div>
                </motion.div>
              )}
            </div>
          </section>
        )}

        {/* 其他项目：普通图片展示区（项目10/项目8不显示此段） */}
        {project.id !== '10' && project.id !== '8' && (
        <section className="relative w-full py-14 md:py-20 bg-card/30">
          <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-4 mb-10"
            >
              <Grid3X3 className="size-5 text-primary" />
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                项目作品展示
              </h2>
              <span className="text-xs font-mono text-muted-foreground tracking-widest">
                GALLERY
              </span>
              <div className="flex-1 h-px bg-border" />
            </motion.div>

            {/* 图片网格：竖版海报用4列等宽，横版项目保留错落布局 */}
            <div className={`grid gap-3 md:gap-4 ${
              project.id === '7'
                ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }`}>
              {(project.id === '7' && !expandedGroups['p7']
                ? project.galleryImages.slice(0, 30)
                : project.galleryImages
              ).map((item: IGalleryItem, i: number) => {
                const gi = project.galleryImages.indexOf(item);
                return (
                <div
                  key={item.src}
                  className={`group relative overflow-hidden bg-card shadow-sm hover:shadow-[0_0_30px_hsl(272_78%_62%_/_0.2)] transition-all duration-500 cursor-zoom-in [transform:translateZ(0)] ${
                    project.id === '7'
                      ? 'aspect-[1/2.16] bg-card/40 rounded-2xl border-0'
                      : `rounded-2xl border border-white/5 hover:border-primary/40 ${item.span} ${item.ratio}`
                  }`}
                  onClick={() => openLightbox(gi)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLightbox(gi);
                    }
                  }}
                  aria-label={`查看大图：${item.title}`}
                >
                  <Image
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-110 [transform:translateZ(0)] ${
                      project.id === '7' ? 'object-contain bg-card/40 rounded-2xl' : 'object-cover'
                    }`}
                  />
                  {/* 标题浮层 */}
                  <div className="absolute inset-x-0 bottom-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                  </div>
                  {/* 放大图标 */}
                  <div className="absolute top-3 right-3 size-8 rounded-full bg-[rgba(12_8_28_0.72)] border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <ZoomIn className="size-4 text-foreground" />
                            </div>
                          </div>
                );
              })}
            </div>

            {project.id === '7' && project.galleryImages.length > 30 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => toggleGroup('p7')}
                  className="px-6 py-2.5 rounded-full border border-border/60 bg-background/60 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                >
                  {expandedGroups['p7']
                    ? '收起'
                    : `展开全部 ${project.galleryImages.length} 张`}
                </button>
              </div>
            )}

            {/* Lightbox 灯箱 */}
            {lightboxIndex !== null && project && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="fixed inset-0 z-[100] bg-[rgba(8_5_20_0.96)] flex items-center justify-center p-4 md:p-10"
                onClick={closeLightbox}
              >
                {/* 关闭按钮 */}
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="absolute top-6 right-6 z-10 size-10 rounded-full bg-card border border-border hover:border-primary/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="关闭"
                >
                  <X className="size-5" />
                </button>

                {/* 上一张 */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrevImage();
                  }}
                  className="absolute left-4 md:left-8 z-10 size-11 md:size-12 rounded-full bg-[rgba(12_8_28_0.85)] border border-border hover:border-primary/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="上一张"
                >
                  <ChevronLeft className="size-6" />
                </button>

                {/* 下一张 */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNextImage();
                  }}
                  className="absolute right-4 md:right-8 z-10 size-11 md:size-12 rounded-full bg-[rgba(12_8_28_0.85)] border border-border hover:border-primary/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="下一张"
                >
                  <ChevronRight className="size-6" />
                </button>

                {/* 图片容器 */}
                <motion.div
                  key={lightboxIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className={`relative rounded-2xl overflow-hidden shadow-2xl shadow-primary/10 ${
                    project.galleryImages[lightboxIndex].isLong
                      ? 'max-w-[50vw] max-h-[85vh] overflow-y-auto w-full h-full flex items-start justify-center'
                      : 'max-w-[90vw] max-h-[80vh]'
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Image
                    src={project.galleryImages[lightboxIndex].src}
                    alt={project.galleryImages[lightboxIndex].title}
                    className={`${
                      project.galleryImages[lightboxIndex].isLong
                        ? 'w-full max-w-full object-contain'
                        : 'max-w-[90vw] max-h-[80vh] object-contain'
                    }`}
                  />
                  {/* 图片标题 */}
                  <div className="absolute bottom-0 left-0 right-0 px-6 py-4 bg-gradient-to-t from-background/80 to-transparent">
                    <p className="text-base font-medium text-foreground">
                      {project.galleryImages[lightboxIndex].title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {lightboxIndex + 1} / {project.galleryImages.length}
                    </p>
                            </div>
                          </motion.div>
              </motion.div>
            )}
          </div>
        </section>
        )}

        {/* 底部导航：上一个/下一个 + 返回列表 */}
        <section className="relative w-full py-14 md:py-20">
          <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {/* 上一个 */}
              {prevProject && (
                <Link
                  to={`/project/${prevProject.id}`}
                  className="group block"
                >
                  <BorderGlow
                    className="rounded-2xl p-5 h-full"
                    backgroundColor="hsl(250 12% 10%)"
                    borderRadius={16}
                    glowColor="280 80 70"
                    glowIntensity={0.7}
                    colors={['#7B2CBF', '#9D4EDD', '#C77DFF']}
                  >
                    <div className="flex items-center gap-3 h-full">
                      <div className="size-10 shrink-0 rounded-full bg-muted flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                        <ChevronLeft className="size-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground mb-1">上一个项目</p>
                        <p className="text-base font-semibold truncate">{prevProject.name}</p>
                      </div>
                    </div>
                  </BorderGlow>
                </Link>
              )}

              {/* 下一个 */}
              {nextProject && (
                <Link
                  to={`/project/${nextProject.id}`}
                  className="group block"
                >
                  <BorderGlow
                    className="rounded-2xl p-5 h-full"
                    backgroundColor="hsl(250 12% 10%)"
                    borderRadius={16}
                    glowColor="280 80 70"
                    glowIntensity={0.7}
                    colors={['#7B2CBF', '#9D4EDD', '#C77DFF']}
                  >
                    <div className="flex items-center gap-3 h-full justify-end">
                      <div className="min-w-0 text-right">
                        <p className="text-xs text-muted-foreground mb-1">下一个项目</p>
                        <p className="text-base font-semibold truncate">{nextProject.name}</p>
                      </div>
                      <div className="size-10 shrink-0 rounded-full bg-muted flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                        <ChevronRight className="size-5" />
                      </div>
                    </div>
                  </BorderGlow>
                </Link>
              )}
            </div>

            {/* 返回作品列表 */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => navigate('/#experience')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:shadow-lg hover:shadow-primary/30 transition-all"
              >
                <ArrowLeft className="size-4" />
                返回作品列表
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

interface LongImageCardProps {
  item: IGalleryItem;
  index: number;
  globalIndex: number;
  groupColor: string;
  labelText?: string;
  onOpen: () => void;
}

function LongImageCard({ item, index, groupColor, labelText = '长图合集', onOpen }: LongImageCardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showHint, setShowHint] = useState(true);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const pct = max > 0 ? (el.scrollTop / max) * 100 : 0;
    setScrollProgress(pct);
    if (pct > 5 && showHint) {
      setShowHint(false);
    }
    if (pct === 0 && !showHint) {
      setShowHint(true);
    }
  }, [showHint]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.08, 0.2) }}
      className="group relative rounded-2xl border border-white/5 bg-card/40 hover:border-primary/40 hover:shadow-[0_0_30px_hsl(272_78%_62%_/_0.2)] transition-all duration-500"
    >
      {/* 顶部进度条 */}
      <div className="absolute top-0 left-0 right-0 z-20 h-1 bg-background/60 rounded-t-2xl overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-fuchsia-400 transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* 滚动容器：固定高760px + 纵向滚动 */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onClick={onOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
        className="relative w-full h-[760px] overflow-y-auto overflow-x-hidden cursor-zoom-in rounded-2xl scrollbar-thin"
        aria-label={`查看长图：${item.title}`}
      >
        <Image
          src={item.src}
          alt={item.title}
          loading="lazy"
          className="w-full h-auto block"
        />
      </div>

      {/* 右下角提示胶囊 */}
      <div
        className={`absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-full text-xs font-medium border border-primary/40 bg-primary/50 text-white shadow-lg transition-opacity duration-300 backdrop-blur-[12px] ${
          showHint ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        长图 · 上下滑动
      </div>

      {/* 右上角放大图标 */}
      <div className="absolute top-3 right-3 z-20 size-8 rounded-full bg-background/60 backdrop-blur-[8px] border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <ZoomIn className="size-4 text-foreground" />
      </div>

      {/* 左上角色系角标 */}
      <div
        className="absolute top-3 left-3 z-20 px-2 py-0.5 rounded-full text-[10px] font-medium border border-white/10"
        style={{ backgroundColor: `${groupColor}30`, color: '#fff' }}
      >
        {labelText}
      </div>

      {/* 底部信息条 */}
      <div className="p-4 border-t border-white/5 bg-card/60 rounded-b-2xl">
        <p className="text-sm font-medium text-foreground">{item.title}</p>
        <p className="text-xs text-muted-foreground mt-1 font-mono">
          {item.dimensions || '超长图'}
        </p>
                            </div>
                          </motion.div>
  );
}

// ===== AI视频项目：竖屏视频网格组件 =====
interface VideoGridSectionProps {
  clips: IVideoClip[];
  title?: string;
}

function VideoGridSection({ clips, title = '视频作品' }: VideoGridSectionProps) {
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null);
  const [mutedIndexes, setMutedIndexes] = useState<Set<number>>(new Set());
  // 播放失败时才标记错误，不再按 URL 来源预判
  const [errorIndexes, setErrorIndexes] = useState<Set<number>>(() => new Set<number>());
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const sectionRef = useRef<HTMLDivElement>(null);

  // IntersectionObserver：整个视频区滚出视口时暂停当前播放的视频
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && playingIndex !== null) {
          const v = videoRefs.current[playingIndex];
          if (v) v.pause();
        }
      },
      { threshold: 0 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, [playingIndex]);

  const handlePlay = useCallback((index: number) => {
    // 已标记为错误源的视频，直接跳过不再重试
    if (errorIndexes.has(index)) return;

    // 暂停上一个正在播放的视频
    if (playingIndex !== null && playingIndex !== index) {
      const prevVideo = videoRefs.current[playingIndex];
      if (prevVideo) {
        prevVideo.pause();
      }
    }
    const video = videoRefs.current[index];
    if (!video) return;

    // video 元素已处于错误状态，直接标记并返回
    if (video.error) {
      setErrorIndexes((prev) => {
        const next = new Set(prev);
        next.add(index);
        return next;
      });
      return;
    }

    // 用户点击播放时，取消静音（合法手势，浏览器允许出声）
    if (mutedIndexes.has(index)) {
      video.muted = false;
      setMutedIndexes((prev) => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
    }
    video.volume = 1;

    setLoadingIndex(index);
    try {
      const playPromise = video.play();
      if (playPromise !== undefined && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setPlayingIndex(index);
            setLoadingIndex(null);
          })
          .catch((err) => {
            // 播放失败（格式不支持 / 跨域 / 自动播放限制等），静默降级
            setLoadingIndex(null);
            setErrorIndexes((prev) => {
              const next = new Set(prev);
              next.add(index);
              return next;
            });
          });
      }
    } catch (err) {
      // 同步抛出的极端情况兜底
      setLoadingIndex(null);
      setErrorIndexes((prev) => {
        const next = new Set(prev);
        next.add(index);
        return next;
      });
    }
  }, [playingIndex, mutedIndexes, errorIndexes]);

  const handleMuteToggle = useCallback((index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRefs.current[index];
    if (!video) return;
    const willMute = !mutedIndexes.has(index);
    video.muted = willMute;
    setMutedIndexes((prev) => {
      const next = new Set(prev);
      if (willMute) {
        next.add(index);
      } else {
        next.delete(index);
      }
      return next;
    });
  }, [mutedIndexes]);

  const handleVideoError = useCallback((index: number) => {
    setErrorIndexes((prev) => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
    if (playingIndex === index) {
      setPlayingIndex(null);
    }
    setLoadingIndex(null);
  }, [playingIndex]);

  const handleVideoEnded = useCallback((index: number) => {
    if (playingIndex === index) {
      setPlayingIndex(null);
    }
  }, [playingIndex]);

  return (
    <section className="relative w-full py-14 md:py-20" ref={sectionRef}>
      <div className="max-w-[1700px] mx-auto px-6 md:px-10 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-4 mb-10"
        >
          <Play className="size-5 text-primary" />
          <h2 className="text-2xl md:text-3xl font-black tracking-tight">
            {title}
          </h2>
          <span className="text-xs font-mono text-muted-foreground tracking-widest">
            VIDEO GALLERY · {String(clips.length).padStart(2, '0')}
          </span>
          <div className="flex-1 h-px bg-border" />
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {clips.map((clip, i) => {
            const isPlaying = playingIndex === i;
            const isLoading = loadingIndex === i;
            const isMuted = mutedIndexes.has(i);
            const hasError = errorIndexes.has(i);
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.05, 0.4) }}
                className="group relative"
              >
                <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-card border border-white/5 hover:border-primary/40 transition-all duration-500 hover:shadow-[0_0_30px_hsl(272_78%_62%_/_0.2)]">
                  {/* 视频元素（仅非错误源才渲染，从物理上杜绝 aka 短链产生视频错误） */}
                  {!hasError && (
                    <video
                      ref={(el) => { videoRefs.current[i] = el; }}
                      src={clip.src}
                      poster={assetUrl(clip.poster)}
                      preload="none"
                      playsInline
                      loop
                      controls={isPlaying}
                      controlsList="nodownload noplaybackrate"
                      disablePictureInPicture
                      onContextMenu={(e) => e.preventDefault()}
                      onEnded={() => handleVideoEnded(i)}
                      onWaiting={() => setLoadingIndex(i)}
                      onPlaying={() => setLoadingIndex(null)}
                      onError={() => handleVideoError(i)}
                      className={`w-full h-full object-cover transition-opacity duration-300 ${
                        isPlaying ? 'opacity-100' : 'opacity-0 absolute inset-0'
                      }`}
                    />
                  )}

                  {/* 封面图（未播放且无错误时显示） */}
                  {!isPlaying && !hasError && (
                    <div
                      className="absolute inset-0 cursor-pointer"
                      onClick={() => handlePlay(i)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handlePlay(i);
                        }
                      }}
                      aria-label={`播放视频：${clip.title}`}
                    >
                      <Image
                        src={assetUrl(clip.poster)}
                        alt={clip.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      {/* 播放按钮 */}
                        <div className="absolute inset-0 flex items-center justify-center">
                        <div className="size-14 md:size-16 rounded-full bg-background/60 backdrop-blur-[8px] border border-white/20 flex items-center justify-center group-hover:bg-primary/90 group-hover:border-primary transition-all duration-300 group-hover:scale-110 shadow-lg">
                          <Play className="size-5 md:size-6 text-foreground group-hover:text-primary-foreground ml-0.5" />
                        </div>
                      </div>
                      {/* loading 状态 */}
                      {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[8px]">
                          <Loader2 className="size-8 text-primary animate-spin" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* 加载失败：柔和提示，保留封面观感 */}
                  {hasError && (
                    <div className="absolute inset-0 cursor-default">
                      <Image
                        src={assetUrl(clip.poster)}
                        alt={clip.title}
                        className="w-full h-full object-cover opacity-70"
                      />
                      <div className="absolute inset-0 bg-background/30 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-center px-3">
                        <VideoOff className="size-6 text-foreground/70" />
                        <p className="text-xs font-medium text-foreground/80">暂无法播放</p>
                        <p className="text-[10px] text-muted-foreground font-mono truncate max-w-full">
                          {clip.title}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 播放中：音量控制按钮（右上角） */}
                  {isPlaying && !hasError && (
                    <button
                      type="button"
                      onClick={(e) => handleMuteToggle(i, e)}
                      className="absolute top-3 right-3 z-20 size-8 rounded-full bg-background/60 backdrop-blur-[8px] border border-white/20 flex items-center justify-center text-foreground hover:bg-primary/80 hover:border-primary hover:text-primary-foreground transition-all"
                      aria-label={isMuted ? '取消静音' : '静音'}
                    >
                      {isMuted ? (
                        <VolumeX className="size-4" />
                      ) : (
                        <Volume2 className="size-4" />
                      )}
                    </button>
                  )}
                  {!isPlaying && !hasError && (
                    <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 bg-gradient-to-t from-background/90 via-background/40 to-transparent pointer-events-none">
                      <p className="text-sm font-medium text-foreground">{clip.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{clip.category}</p>
                    </div>
                  )}
                            </div>
                          </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
