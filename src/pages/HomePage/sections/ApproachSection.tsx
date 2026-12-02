import { motion } from 'framer-motion';
import { Target, MessageSquare, Lightbulb } from 'lucide-react';
import BorderGlow from '@/components/BorderGlow/BorderGlow';
import Scanner from '@/components/Scanner/Scanner';

const PRINCIPLES = [
  {
    icon: Target,
    num: '01',
    title: '先走一遍店',
    subtitle: 'Walk the Store First',
    desc: '接一个节点前，我先去店里走一圈：看柜台高度、看灯、看顾客在哪里停下来。尺寸和距离定了，画面才知道该长什么样。',
  },
  {
    icon: MessageSquare,
    num: '02',
    title: '一套骨架，换种语气',
    subtitle: 'One Skeleton, Many Voices',
    desc: '先用一套版式骨架锁住品牌识别，再按抖音、朋友圈、门店海报换语气。同一张脸，不同场合说不同的话。',
  },
  {
    icon: Lightbulb,
    num: '03',
    title: '从头盯到尾',
    subtitle: 'End to End, By Hand',
    desc: '从脚本、分镜、AI 生成、调色，到印前文件和上墙验收，我自己跟完。不把落地丢给别人，也不让效果死在打样上。',
  },
];

export default function ApproachSection() {
  return (
    <section
      id="approach"
      className="relative w-full py-14 md:py-20 bg-background overflow-hidden"
    >
      <Scanner
        color1="#7B2CBF"
        color2="#9D4EDD"
        color3="#C77DFF"
        opacity={0.5}
        brightness={0.9}
        glow={0.25}
        vignette={0.3}
        contrast={1.2}
        scanDirection="horizontal"
        speed={0.3}
        bandDensity={10}
        mouseInteraction={false}
        className="absolute inset-0"
      />
      <div className="absolute inset-0 bg-background/55 pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1700px] mx-auto px-5 sm:px-8 md:px-12">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="flex items-end justify-between flex-wrap gap-6 mb-16"
        >
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-xs font-mono tracking-[0.3em] text-primary">
                04 / APPROACH
              </span>
              <div className="w-8 h-px bg-primary/60" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tight">
              My <span className="text-primary">Approach</span>
            </h2>
            <p className="mt-3 text-xl md:text-2xl text-muted-foreground font-light">
              工作理念
            </p>
          </div>
          <div className="text-right">
            <span className="text-5xl md:text-7xl font-black text-foreground/[0.06] font-mono">
              04
            </span>
          </div>
        </motion.div>

        {/* 金句大标题 */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mb-20 text-center"
        >
          <h3 className="text-3xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight">
            <span className="text-muted-foreground font-light italic">
              &ldquo;Built for the counter,
            </span>
            <br />
            <span className="bg-gradient-to-r from-primary via-purple-300 to-primary bg-clip-text text-transparent">
              not the moodboard
            </span>
            <span className="text-muted-foreground font-light italic">
              .&rdquo;
            </span>
          </h3>
          <p className="mt-6 text-xl md:text-2xl text-foreground/80 font-light tracking-widest">
            为柜台而做，不为情绪板而做
          </p>
        </motion.div>

        {/* 三大原则卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRINCIPLES.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.num}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, delay: 0.1 * i }}
              >
                <BorderGlow
                  className="group h-full"
                  backgroundColor="hsl(250 12% 10% / 0.5)"
                  borderRadius={16}
                  glowColor="280 80 70"
                  glowIntensity={1.3}
                  colors={['#7B2CBF', '#9D4EDD', '#C77DFF']}
                >
                  <div className="relative p-8 h-full flex flex-col">
                    {/* 角标 */}
                    <div className="absolute top-5 right-5 text-6xl font-black text-foreground/[0.04] font-mono leading-none">
                      {p.num}
                    </div>

                    {/* 图标 */}
                    <div className="relative w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                      <Icon className="size-6" />
                    </div>

                    {/* 标题 */}
                    <div className="mb-4">
                      <h4 className="text-xl font-bold mb-1">{p.title}</h4>
                      <p className="text-xs font-mono text-muted-foreground tracking-wider">
                        {p.subtitle}
                      </p>
                    </div>

                    {/* 描述 */}
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      {p.desc}
                    </p>

                    {/* 底部装饰线 */}
                    <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-muted-foreground tracking-wider">
                        信条 {p.num}
                      </span>
                      <div className="flex gap-1">
                        <div className="w-8 h-0.5 rounded-full bg-primary/30 group-hover:bg-primary/60 transition-colors" />
                        <div className="w-4 h-0.5 rounded-full bg-primary/20 group-hover:bg-primary/40 transition-colors" />
                      </div>
                    </div>
                  </div>
                </BorderGlow>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
