import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NavLink } from '@lark-apaas/client-toolkit-lite';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { assetUrl } from '@/lib/asset';

const NAV_ITEMS = [
  { label: '首页', href: '#cover' },
  { label: '关于我', href: '#about' },
  { label: '项目经验', href: '#experience' },
  { label: '联系我', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.25 });
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-background/95 md:bg-background/70 backdrop-blur-none md:backdrop-blur-xl border-b border-border/40 shadow-lg shadow-background/50'
          : 'bg-transparent'
      }`}
    >
      {isHome && (
        <motion.div
          aria-hidden
          style={{ scaleX: progress }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-primary/60 via-purple-300/90 to-primary/60"
        />
      )}
      <div
        className={`max-w-[1700px] mx-auto px-6 md:px-12 transition-all duration-500 flex items-center justify-between ${
          scrolled ? 'h-16' : 'h-20'
        }`}
      >
        {/* Logo */}
        <Link to="/#cover" className="flex shrink-0 items-center gap-3 group">
          <div className="relative w-9 h-9 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-primary via-purple-500 to-primary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-shadow duration-500">
            <span className="text-white font-black text-base md:text-lg tracking-tighter">
              W
            </span>
            <div className="absolute inset-0 rounded-xl border border-white/20" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm md:text-base font-bold tracking-wider text-foreground group-hover:text-primary transition-colors">
              WILLING WONG
            </span>
            <span className="text-[10px] font-mono tracking-[0.2em] text-muted-foreground">
              AIGC设计师 · 视觉设计师
            </span>
          </div>
        </Link>

        {/* 桌面导航 */}
        <nav className="hidden md:flex items-center">
          <div className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-card/40 backdrop-blur-md border border-border/50">
            {NAV_ITEMS.map((item) =>
              isHome ? (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    `relative px-4 py-2 text-sm font-medium tracking-wide transition-all duration-300 rounded-full ${
                      isActive
                        ? 'text-primary-foreground bg-primary shadow-md shadow-primary/30'
                        : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ) : (
                <Link
                  key={item.href}
                  to={`/${item.href}`}
                  className="relative px-4 py-2 text-sm font-medium tracking-wide text-muted-foreground hover:text-foreground hover:bg-white/[0.04] transition-all duration-300 rounded-full"
                >
                  {item.label}
                </Link>
              ),
            )}
          </div>
        </nav>

        {/* 右侧状态 */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-medium text-green-400">
              可接项目
            </span>
          </div>
        </div>

        {/* 移动端汉堡按钮 */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-card/60 border border-border/50 text-foreground hover:bg-card transition-colors"
          aria-label="打开菜单"
        >
          <Menu className="size-5" />
        </button>
      </div>

      {/* 移动端抽屉菜单 */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden fixed inset-0 z-50 bg-background/95 backdrop-blur-xl"
          >
            <div className="flex flex-col h-full">
              {/* 抽屉顶部栏 */}
              <div className="flex items-center justify-between px-6 h-16 border-b border-border/40">
                <div className="flex items-center gap-3">
                  <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-purple-500 to-primary flex items-center justify-center">
                    <span className="text-white font-black text-base tracking-tighter">
                      W
                    </span>
                  </div>
                  <span className="text-sm font-bold tracking-wider text-foreground">
                    WILLING WONG
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-10 h-10 rounded-lg bg-card/60 border border-border/50 text-foreground hover:bg-card transition-colors"
                  aria-label="关闭菜单"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* 导航项列表 */}
              <nav className="flex-1 px-6 py-8 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 * index }}
                  >
                    {isHome ? (
                      <NavLink
                        to={item.href}
                        onClick={handleNavClick}
                        className={({ isActive }) =>
                          `flex items-center justify-between px-5 py-4 rounded-xl transition-all duration-300 ${
                            isActive
                              ? 'bg-primary/15 text-primary border border-primary/30'
                              : 'text-foreground/80 hover:bg-card/50 hover:text-foreground'
                          }`
                        }
                      >
                        <span className="text-lg font-medium">{item.label}</span>
                        <span className="text-xs font-mono text-muted-foreground">
                          0{index + 1}
                        </span>
                      </NavLink>
                    ) : (
                      <Link
                        to={`/${item.href}`}
                        onClick={handleNavClick}
                        className="flex items-center justify-between px-5 py-4 rounded-xl text-foreground/80 hover:bg-card/50 hover:text-foreground transition-all duration-300"
                      >
                        <span className="text-lg font-medium">{item.label}</span>
                        <span className="text-xs font-mono text-muted-foreground">
                          0{index + 1}
                        </span>
                      </Link>
                    )}
                  </motion.div>
                ))}
              </nav>

              {/* 抽屉底部状态 */}
              <div className="px-6 pb-8 pt-4 border-t border-border/40">
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium text-green-400">
                    可接项目 · Available for work
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
