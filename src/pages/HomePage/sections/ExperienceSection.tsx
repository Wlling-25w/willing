import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MOCK_PROJECTS, PROJECT_CATEGORY_COLORS } from '@/data/projects';
import Scanner from '@/components/Scanner/Scanner';
import CircularGallery from '@/components/CircularGallery/CircularGallery';
import { ArrowUpRight } from 'lucide-react';

const CATEGORIES = [
  { value: 'all', label: '全部' },
  { value: 'ai', label: 'AI创意' },
  { value: 'aivideo', label: 'AI视频' },
  { value: 'brand', label: '品牌视觉' },
  { value: 'ui', label: 'UI设计' },
  { value: 'animation', label: '动画设计' },
];

/** 窄屏使用更紧凑的画廊参数 */
function useCompactGallery() {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024,
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return compact;
}

export default function ExperienceSection() {
  const navigate = useNavigate();
  const compact = useCompactGallery();
  const [category, setCategory] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    if (category === 'all') return MOCK_PROJECTS;
    if (category === 'ai') return MOCK_PROJECTS.filter((p) => p.category === 'ai' || p.category === 'aivideo');
    return MOCK_PROJECTS.filter((p) => p.category === category);
  }, [category]);

  const total = filtered.length;
  const current = Math.min(activeIndex, Math.max(total - 1, 0));
  const active = filtered[current] ?? MOCK_PROJECTS[0];
  const activeColor = PROJECT_CATEGORY_COLORS[active.category];

  const galleryItems = useMemo(
    () =>
      filtered.map((project) => ({
        image: project.imageUrl,
        text: project.name.length > 14 ? `${project.name.slice(0, 14)}…` : project.name,
        description: `${project.date} · ${project.categoryLabel}`,
        alt: project.name,
      })),
    [filtered],
  );

  const pickCategory = (value: string) => {
    setCategory(value);
    setActiveIndex(0);
  };

  return (
    <section
      id="experience"
      className="relative w-full pt-20 pb-16 md:pt-28 md:pb-24 scroll-mt-24 bg-background overflow-hidden"
    >
      <Scanner
        color1="#7B2CBF"
        color2="#C77DFF"
        color3="#E0AAFF"
        opacity={0.45}
        brightness={0.85}
        glow={0.2}
        vignette={0.35}
        contrast={1.15}
        scanDirection="diagonal"
        speed={0.35}
        bandDensity={8}
        mouseInteraction={false}
        className="absolute inset-0"
      />
      <div className="absolute inset-0 bg-background/50 pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent pointer-events-none" />
      <div className="absolute bottom-1/3 left-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1700px] mx-auto px-5 sm:px-8 md:px-12">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="flex items-end justify-between flex-wrap gap-6 mb-12 md:mb-16"
        >
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-xs font-mono tracking-[0.3em] text-primary">
                03 / EXPERIENCE
              </span>
              <div className="w-8 h-px bg-primary/60" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tight">
              My <span className="text-primary">Experience</span>
            </h2>
            <p className="mt-3 text-base md:text-lg tracking-[0.15em] text-muted-foreground font-light">
              项目经验
            </p>
          </div>
          <div className="text-right">
            <span className="text-5xl md:text-7xl font-black text-foreground/[0.06] font-mono">
              03
            </span>
          </div>
        </motion.div>

        {/* 5-1 项目案例标题行 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-6 flex items-center gap-3 whitespace-nowrap"
        >
          <span className="text-primary text-lg">◆</span>
          <h3 className="text-lg sm:text-xl font-bold tracking-wide">SELECTED WORKS</h3>
          <span className="hidden sm:inline text-xs font-mono text-muted-foreground">
            / 精选案例
          </span>
          <div className="flex-1 h-px bg-border/60 min-w-4" />
          <span className="text-[10px] sm:text-xs font-mono text-muted-foreground tabular-nums">
            {filtered.length.toString().padStart(2, '0')} PCS
          </span>
        </motion.div>

        {/* 分类筛选 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-10 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => pickCategory(c.value)}
              className={`px-4 py-2 text-sm rounded-full border transition-all duration-300 ${
                category === c.value
                  ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                  : 'bg-white/[0.03] text-muted-foreground border-white/10 hover:bg-primary/[0.06] hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {c.label}
            </button>
          ))}
        </motion.div>

        {/* 弧形画廊展示 */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8 }}
          className="relative -mx-2 sm:mx-0"
        >
          <div className="relative h-[380px] sm:h-[420px] md:h-[500px] lg:h-[560px] xl:h-[600px]">
            <CircularGallery
              key={`gallery-${category}`}
              items={galleryItems}
              bend={compact ? 2.4 : 3}
              itemSize={compact ? 0.95 : 0.8}
              itemAspect={1.38}
              gap={compact ? 0.16 : 0.2}
              borderRadius={0.08}
              wave={0.7}
              fadeEdges={compact ? 0.12 : 0.1}
              shadow={0}
              textColor="#ffffff"
              font={`700 ${compact ? 18 : 22}px "Space Grotesk", "Noto Sans SC", sans-serif`}
              showTitles
              scrollSpeed={2}
              scrollEase={0.05}
              snap
              autoScroll={0.2}
              openOnClick={false}
              intro={false}
              dpr={compact ? 1.4 : 1.6}
              onActiveChange={(index: number) => setActiveIndex(index)}
              onItemClick={(_item: unknown, index: number) => {
                const target = filtered[index];
                if (target) navigate(`/project/${target.id}`);
              }}
            />
          </div>

          {/* 当前项目信息 + 入口 */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <span
                className={`rounded-full border border-white/10 px-2.5 py-1 text-[11px] ${activeColor.bg} ${activeColor.text}`}
              >
                {active.categoryLabel}
              </span>
              <span className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground">
                {active.date}
              </span>
              <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground/70 tabular-nums">
                {(current + 1).toString().padStart(2, '0')} / {total.toString().padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden lg:inline font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
                拖拽 / Shift+滚轮切换
              </span>
              <Link
                to={`/project/${active.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-shadow hover:shadow-lg hover:shadow-primary/40"
              >
                查看完整项目
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
