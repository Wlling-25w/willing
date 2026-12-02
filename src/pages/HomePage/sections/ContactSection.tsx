import { motion } from 'framer-motion';
import { MOCK_CONTACT } from '@/data/contact';
import { Phone, Mail, MessageCircle } from 'lucide-react';
import { UniversalLink } from '@lark-apaas/client-toolkit-lite';
import Scanner from '@/components/Scanner/Scanner';
import { assetUrl } from '@/lib/asset';

const contactItems = [
  { icon: Phone, label: '电话', value: MOCK_CONTACT.phone, sub: 'Phone' },
  { icon: Mail, label: '邮箱', value: MOCK_CONTACT.email, sub: 'Email' },
  { icon: MessageCircle, label: '微信', value: MOCK_CONTACT.wechat, sub: 'WeChat' },
];

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="relative w-full pt-20 pb-16 md:pt-28 md:pb-24 scroll-mt-24 bg-background overflow-hidden"
    >
      <Scanner
        color1="#7B2CBF"
        color2="#9D4EDD"
        color3="#E0AAFF"
        opacity={0.55}
        brightness={1.0}
        glow={0.35}
        vignette={0.2}
        contrast={1.3}
        scanDirection="vertical"
        speed={0.45}
        bandDensity={15}
        mouseInteraction={false}
        className="absolute inset-0"
      />
      <div className="absolute inset-0 bg-background/60 pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-primary/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="relative max-w-[1700px] mx-auto px-5 sm:px-8 md:px-12">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="flex items-end justify-between flex-wrap gap-4 mb-12 md:mb-16"
        >
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-xs font-mono tracking-[0.3em] text-primary">
                04 / CONTACT
              </span>
              <div className="w-8 h-px bg-primary/60" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tight">
              Work with <span className="text-primary">Me</span>
            </h2>
            <p className="mt-3 text-base md:text-lg tracking-[0.15em] text-muted-foreground font-light">
              联系我
            </p>
          </div>
          <div className="text-right">
            <span className="text-5xl md:text-7xl font-black text-foreground/[0.06] font-mono">
              04
            </span>
          </div>
        </motion.div>

        {/* 主体：左大右小 */}
        <div className="grid grid-cols-12 gap-6">
          {/* 左侧：大标题 + 合作邀约 */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="col-span-12 lg:col-span-7"
          >
            <div
              className="relative rounded-2xl p-8 md:p-12 h-full overflow-hidden backdrop-blur-[16px]"
              style={{
                background:
                  'linear-gradient(135deg, rgba(25, 15, 55, 0.65) 0%, rgba(20, 10, 40, 0.5) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 20px 60px -20px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div className="absolute top-5 right-6 text-[10px] font-mono text-muted-foreground tracking-wider">
                LET&apos;S CREATE
              </div>

              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight mb-6">
                期待与贵公司一起，
                <br />
                把创意视觉
                <br />
                做出
                <span className="bg-gradient-to-r from-primary via-purple-300 to-primary bg-clip-text text-transparent">
                  新可能
                </span>
              </h3>

              <p className="text-lg text-muted-foreground leading-relaxed max-w-xl mb-10">
                {MOCK_CONTACT.subtitle}——品牌视觉升级、新媒体视觉体系搭建、IP 形象设计与 AI 创意探索，都欢迎随时沟通你的想法。
              </p>

              <div className="flex flex-wrap gap-4">
                <UniversalLink
                  to={`mailto:${MOCK_CONTACT.email}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:shadow-lg hover:shadow-primary/40 transition-all duration-300 -translate-y-0.5 hover:-translate-y-1"
                >
                  <Mail className="size-4" />
                  发送邮件
                </UniversalLink>
                <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/10 bg-white/[0.02] text-foreground">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm">可接项目</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 右侧：联系方式规格列表 */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="col-span-12 lg:col-span-5"
          >
            <div
              className="rounded-2xl overflow-hidden h-full flex flex-col backdrop-blur-[12px]"
              style={{
                background: 'rgba(20, 12, 50, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 20px 60px -20px rgba(0, 0, 0, 0.5)',
              }}
            >
              {/* 顶部栏 */}
              <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500/70" />
                  <div className="w-2 h-2 rounded-full bg-yellow-500/70" />
                  <div className="w-2 h-2 rounded-full bg-green-500/70" />
                </div>
                <span className="text-[10px] font-mono text-muted-foreground tracking-wider">
                  CONTACT INFO · 联系方式
                </span>
              </div>

              <div className="p-2 flex flex-col gap-1">
                {contactItems.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: 10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.08 * i }}
                      className={`flex items-center gap-4 px-4 py-4 rounded-xl ${
                        i % 2 === 0 ? 'bg-white/[0.02]' : ''
                      } hover:bg-white/[0.04] transition-colors group`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                        <Icon className="size-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-mono text-muted-foreground tracking-wider mb-0.5">
                          {item.sub}
                        </div>
                        <div className="text-sm font-medium text-foreground truncate">
                          {item.value}
                        </div>
                      </div>
                      <div className="text-xs font-mono text-muted-foreground">
                        {item.label}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* 微信二维码 */}
              <div className="mx-2 mb-2 flex-1 min-h-[140px] rounded-xl border border-dashed border-primary/25 bg-primary/[0.05] flex items-center gap-4 p-4">
                <div className="shrink-0 w-[140px] h-[140px] rounded-lg overflow-hidden bg-white p-1.5 shadow-lg shadow-black/30">
                  <img
                    src={assetUrl('/portfolio/wechat-qr.jpg')}
                    alt="微信二维码 · Willing Wong"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono tracking-[0.3em] text-primary/70">
                    WECHAT · 微信
                  </span>
                  <span className="text-base font-bold text-foreground">
                    扫码加我微信
                  </span>
                  <span className="mt-1 text-[10px] font-mono tracking-[0.2em] text-muted-foreground/80">
                    AVAILABLE FOR PROJECTS
                  </span>
                </div>
              </div>

              {/* 底部装饰 */}
              <div className="mt-auto px-5 py-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] font-mono text-muted-foreground tracking-wider">
                  © 2026 WILLING WONG
                </span>
                <span className="text-[10px] font-mono text-primary/60 tracking-wider">
                  PORTFOLIO · 2026
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
