import { motion, useInView } from 'framer-motion';
import { MOCK_DESIGNER } from '@/data/designer';
import { Image } from '@/components/ui/image';
import { Palette, Pencil, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Scanner from '@/components/Scanner/Scanner';
import BorderGlow from '@/components/BorderGlow/BorderGlow';
import { assetUrl } from '@/lib/asset';

const EXPERTISE_GROUPS = [
  { title: '擅长方向', sub: 'Directions', items: MOCK_DESIGNER.expertise.directions, icon: Palette },
];

const TOOL_SKILLS = [
  { name: 'Photoshop', desc: '海报创意 · 视觉精修 · 图像合成', value: 95 },
  { name: 'Illustrator', desc: '矢量插画 · VI 系统 · 字体设计', value: 90 },
  { name: 'AIGC 图像', desc: 'Midjourney / GPT-image / 即梦 / LiblibAI', value: 85 },
  { name: 'AIGC 视频', desc: 'Runway / 即梦 / TapNow（AI 短片、动态海报）', value: 85 },
  { name: 'AI 大模型', desc: '豆包 / ChatGPT（创意、文案、工作流）', value: 80 },
  { name: 'After Effects / Premiere Pro', desc: '动效 · 剪辑包装', value: 80 },
  { name: 'C4D', desc: '产品建模 · 场景渲染 · 三维视觉', value: 65 },
];

function ToolSkillsCard() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [started, setStarted] = useState(false);
  const reduceMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  useEffect(() => {
    if ((isInView || reduceMotion) && !started) {
      setStarted(true);
    }
  }, [isInView, started, reduceMotion]);

  const Icon = Pencil;

  return (
    <BorderGlow
      className="group h-full"
      backgroundColor="hsl(250 12% 10% / 0.5)"
      borderRadius={12}
      glowColor="280 80 70"
      glowIntensity={1.2}
      colors={['#7B2CBF', '#9D4EDD', '#C77DFF']}
    >
      <div ref={ref}>
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
            <Icon className="size-5" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">工具技能</h4>
            <p className="text-[10px] font-mono text-muted-foreground">
              Tools
            </p>
          </div>
        </div>
        <div className="space-y-3">
          {TOOL_SKILLS.map((skill, i) => (
            <ToolSkillRow
              key={skill.name}
              name={skill.name}
              desc={skill.desc}
              value={skill.value}
              animate={started}
              delay={i * 60}
            />
          ))}
        </div>
      </div>
    </BorderGlow>
  );
}

function ToolSkillRow({
  name,
  desc,
  value,
  animate,
  delay,
}: {
  name: string;
  desc: string;
  value: number;
  animate: boolean;
  delay: number;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!animate) return;

    const duration = 1100;
    const startTime = performance.now() + delay;
    let raf = 0;

    const ease = (t: number) => {
      // cubic-bezier(.22,.61,.36,1) 近似
      const c1 = 0.22;
      const c2 = 0.61;
      const c3 = 0.36;
      // 简化使用 easeOutCubic 近似
      return 1 - Math.pow(1 - t, 3);
    };

    const tick = (now: number) => {
      if (now < startTime) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, (now - startTime) / duration);
      setDisplayValue(Math.round(ease(t) * value));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, value, delay]);

  const finalValue = animate ? value : 0;
  const reduceMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const width = animate ? `${value}%` : '0%';

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2 min-w-0">
        <div className="flex items-baseline gap-2 min-w-0 flex-1">
          <span
            className="text-[13px] font-semibold text-foreground shrink-0"
          >
            {name}
          </span>
          <span
            className="text-[11px] text-muted-foreground truncate"
            title={desc}
            style={{ color: '#8B8B99' }}
          >
            {desc}
          </span>
        </div>
        <span
          className="text-[11px] font-mono shrink-0 tabular-nums"
          style={{ color: '#B98CFF' }}
        >
          {animate && !reduceMotion ? displayValue : value}%
        </span>
      </div>
      <div
        className="w-full h-[4px] rounded-full overflow-hidden"
        style={{ background: 'rgba(255, 255, 255, 0.10)' }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width,
            background: 'linear-gradient(90deg, #7B2CBF, #C77DFF)',
            boxShadow: '0 0 8px rgba(199, 125, 255, 0.45)',
            transition: reduceMotion
              ? 'none'
              : animate
                ? `width 1.1s cubic-bezier(.22,.61,.36,1) ${delay}ms`
                : 'none',
          }}
        />
      </div>
    </div>
  );
}

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const itemFade = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export default function AboutSection() {
  const designer = MOCK_DESIGNER;

  const infoRows = [
    { label: '姓名', value: `${designer.name} / ${designer.englishName}` },
    { label: '职位', value: 'AIGC设计师 · 视觉设计师' },
    { label: '经验', value: `${designer.experience} 设计经验` },
    { label: '专长', value: designer.expertise.directions.slice(0, 3).join(' / ') },
  ];

  return (
    <section
      id="about"
      className="relative w-full pt-20 pb-16 md:pt-28 md:pb-24 scroll-mt-24 bg-background overflow-hidden"
    >
      <Scanner
        color1="#7B2CBF"
        color2="#C77DFF"
        color3="#E0AAFF"
        opacity={0.55}
        brightness={1.0}
        glow={0.3}
        vignette={0.25}
        contrast={1.25}
        scanDirection="vertical"
        speed={0.4}
        bandDensity={12}
        mouseInteraction={false}
        className="absolute inset-0"
      />
      <div className="absolute inset-0 bg-background/50 pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      {/* 顶部渐变过渡层：承接首屏底部背景色，避免分屏处出现硬边 */}
      <div
        className="absolute inset-x-0 top-0 h-[180px] pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, var(--background) 0%, rgba(14, 12, 19, 0.86) 22%, rgba(14, 12, 19, 0.45) 52%, rgba(14, 12, 19, 0.12) 80%, rgba(14, 12, 19, 0) 100%)',
        }}
      />

      <div className="relative max-w-[1700px] mx-auto px-5 sm:px-8 md:px-12">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="mb-12 md:mb-16 flex items-end justify-between flex-wrap gap-6"
        >
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-xs font-mono tracking-[0.3em] text-primary">
                02 / ABOUT
              </span>
              <div className="w-8 h-px bg-primary/60" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tight">
              About <span className="text-primary">Me</span>
            </h2>
            <p className="mt-3 text-base md:text-lg tracking-[0.15em] text-muted-foreground font-light">
              关于我
            </p>
          </div>
          <div className="text-right">
            <span className="text-5xl md:text-7xl font-black text-foreground/[0.06] font-mono">
              02
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-12 gap-8">
          {/* 左侧：人像 + 简介 */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
            className="col-span-12 lg:col-span-5 flex flex-col gap-8"
          >
              <div className="relative group">
                {/* 紫色外发光光晕 */}
                <div className="absolute -inset-2 bg-primary/30 rounded-[28px] blur-xl opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                {/* 照片容器 */}
                <div className="relative overflow-hidden rounded-2xl border border-primary/20 shadow-lg aspect-[4/5]">
                  <Image
                    src={assetUrl('/portfolio/avatar-hd.jpg')}
                    alt={designer.name}
                    className="w-full h-full object-cover object-center-top"
                  />
                  {/* 底部轻微渐变，承载姓名文字 */}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  {/* 姓名职位叠层 */}
                  <div className="absolute bottom-4 left-4 right-4 z-10">
                    <div className="text-[10px] font-mono text-primary/90 tracking-[0.2em] mb-1">
                      WW
                    </div>
                    <div className="text-lg font-bold text-white drop-shadow-md">
                      {designer.name}
                      <span className="text-sm text-white/70 font-normal ml-2">
                        {designer.englishName}
                      </span>
                    </div>
                    <div className="text-xs text-white/80">
                      {designer.position}
                    </div>
                  </div>
                </div>
              </div>

            {/* 简介卡片 - 磨砂玻璃 */}
            <div
              className="rounded-2xl p-6 backdrop-blur-[12px] mt-auto"
              style={{
                background: 'rgba(20, 12, 50, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 16px 40px -16px rgba(0, 0, 0, 0.45)',
              }}
            >
              <h3 className="text-lg font-bold mb-3">{designer.position}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                {designer.bio}
              </p>
            </div>

          </motion.div>

          {/* 右侧：EXPERTISE + SERVICES */}
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="col-span-12 lg:col-span-7 space-y-8"
          >
            {/* BASIC INFO · 基础信息（横排规格条） */}
            <motion.div variants={itemFade}>
              <div
                className="rounded-2xl overflow-hidden backdrop-blur-[12px]"
                style={{
                  background: 'rgba(20, 12, 50, 0.55)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 16px 40px -16px rgba(0, 0, 0, 0.45)',
                }}
              >
                <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">
                    BASIC INFO · 基础信息
                  </span>
                  <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/30" />
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/15" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2">
                  {infoRows.map((row, i) => (
                    <div
                      key={row.label}
                      className={`px-5 py-4 ${
                        i < infoRows.length - 1 ? 'border-b border-white/[0.04]' : ''
                      } ${i % 2 === 0 ? 'sm:border-r sm:border-white/[0.04]' : ''}`}
                    >
                      <div className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] mb-1.5">
                        {row.label}
                      </div>
                      <div className="text-sm text-foreground leading-snug">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* MY EXPERTISE */}
            <motion.div variants={itemFade}>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-primary text-lg">◆</span>
                <h3 className="text-xl font-bold tracking-wide">MY EXPERTISE</h3>
                <span className="text-xs font-mono text-muted-foreground">
                  / 我的专业
                </span>
                <div className="flex-1 h-px bg-border/60" />
                <span className="text-xs font-mono text-muted-foreground">
                  {designer.experience} YEARS
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {EXPERTISE_GROUPS.map((group, i) => {
                  const Icon = group.icon;
                  return (
                    <motion.div
                      key={group.title}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.1 * i }}
                      className="h-full"
                    >
                      <BorderGlow
                        className="group h-full"
                        backgroundColor="hsl(250 12% 10% / 0.5)"
                        borderRadius={12}
                        glowColor="280 80 70"
                        glowIntensity={1.2}
                        colors={['#7B2CBF', '#9D4EDD', '#C77DFF']}
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                            <Icon className="size-5" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm">
                              {group.title}
                            </h4>
                            <p className="text-[10px] font-mono text-muted-foreground">
                              {group.sub}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {group.items.map((item) => (
                            <span
                              key={item}
                              className="px-2.5 py-1 text-xs rounded-md bg-background/60 text-muted-foreground border border-border/40"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </BorderGlow>
                    </motion.div>
                  );
                })}

                {/* 工具技能卡片 - 进度条 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="h-full"
                >
                  <ToolSkillsCard />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
