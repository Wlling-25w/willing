import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';
import { MOCK_METRICS } from '@/data/metrics';
import Scanner from '@/components/Scanner/Scanner';

function MetricCounter({ value, unit }: { value: number; unit: string }) {
  const spring = useSpring(0, { stiffness: 60, damping: 20, mass: 0.8 });
  const display = useTransform(spring, (v) => Math.round(v).toString());
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView) {
      spring.set(value);
    }
  }, [inView, value, spring]);

  return (
    <span className="tabular-nums">
      <motion.span
        onViewportEnter={() => setInView(true)}
        viewport={{ once: true, amount: 0.5 }}
      >
        {display}
      </motion.span>
      {unit}
    </span>
  );
}

export default function ResultsSection() {
  return (
    <section
      id="results"
      className="relative w-full py-14 md:py-20 bg-background overflow-hidden"
    >
      <Scanner
        color1="#9D4EDD"
        color2="#C77DFF"
        color3="#7B2CBF"
        opacity={0.5}
        brightness={1.0}
        glow={0.3}
        vignette={0.25}
        contrast={1.25}
        scanDirection="vertical"
        speed={0.25}
        bandDensity={14}
        mouseInteraction={false}
        className="absolute inset-0"
      />
      <div className="absolute inset-0 bg-background/60 pointer-events-none" />
      <div className="absolute top-0 left-1/3 w-[700px] h-[500px] bg-primary/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-[1700px] mx-auto px-5 sm:px-8 md:px-12">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="flex items-end justify-between flex-wrap gap-4 mb-16"
        >
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-xs font-mono tracking-[0.3em] text-primary">
                05 / RESULTS
              </span>
              <div className="w-8 h-px bg-primary/60" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tight">
              Result & <span className="text-primary">Growth</span>
            </h2>
            <p className="mt-3 text-xl md:text-2xl text-muted-foreground font-light">
              数据成果
            </p>
          </div>
          <div className="text-right">
            <span className="text-5xl md:text-7xl font-black text-foreground/[0.06] font-mono">
              05
            </span>
          </div>
        </motion.div>

        {/* 主体：左大右小布局 */}
        <div className="grid grid-cols-12 gap-6">
          {/* 左侧：三大核心指标大数字 */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="col-span-12 lg:col-span-8"
          >
            <div
              className="relative rounded-2xl p-8 md:p-12 h-full overflow-hidden backdrop-blur-[16px]"
              style={{
                background:
                  'linear-gradient(135deg, rgba(25, 15, 55, 0.65) 0%, rgba(20, 10, 40, 0.5) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              {/* 装饰角标 */}
              <div className="absolute top-5 right-6 flex items-center gap-2">
                <span className="text-[10px] font-mono text-muted-foreground tracking-wider">
                  KEY METRICS · 核心指标
                </span>
              </div>

              <div className="space-y-10">
                {MOCK_METRICS.map((metric, i) => (
                  <motion.div
                    key={metric.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1 * i }}
                    className="flex items-end justify-between gap-8 pb-8 border-b border-white/5 last:border-0 last:pb-0"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="text-xs font-mono text-primary/60 w-6 shrink-0">
                        0{i + 1}
                      </span>
                      <span className="text-6xl md:text-8xl font-black tracking-tighter bg-gradient-to-br from-white via-purple-200 to-primary bg-clip-text text-transparent">
                        +
                        <MetricCounter value={metric.value} unit={metric.unit} />
                      </span>
                    </div>
                    <div className="text-right min-w-[200px] max-w-[280px]">
                      <div className="text-lg font-bold text-foreground mb-1">
                        {metric.label}
                      </div>
                      <div className="text-sm text-muted-foreground leading-relaxed">
                        {metric.description}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* 右侧：规格列表 + 进度条 */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="col-span-12 lg:col-span-4 space-y-6"
          >
            {/* 增长概览卡片 */}
            <div
              className="rounded-2xl overflow-hidden backdrop-blur-[12px]"
              style={{
                background: 'rgba(20, 12, 50, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-mono text-green-400 tracking-wider">
                    GROWING · 持续增长
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-primary/60" />
                  <div className="w-2 h-2 rounded-full bg-primary/40" />
                </div>
              </div>

              <div className="p-5 space-y-5">
                {MOCK_METRICS.map((metric, i) => (
                  <div key={metric.id}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-muted-foreground">
                        {metric.label}
                      </span>
                      <span className="text-xs font-mono text-primary">
                        +{metric.value}{metric.unit}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${metric.value * 0.7}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, delay: 0.3 + i * 0.15, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-primary/80 to-purple-400"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 数据说明卡片 */}
            <div
              className="rounded-2xl p-5 backdrop-blur-[12px]"
              style={{
                background: 'rgba(25, 15, 55, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                <span className="text-primary">◆</span>
                数据说明
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                以上数据基于近一年服务客户的平均增长表现统计，涵盖品牌视觉升级、新媒体视觉体系搭建与活动营销视觉等多个方向，实际效果因行业、预算与运营配合等因素有所差异。
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
