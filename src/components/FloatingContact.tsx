import { Link, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FloatingContact() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const href = isHome ? '#contact' : '/#contact';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 2, duration: 0.5 }}
      className="fixed right-4 md:right-8 z-40 bottom-[calc(1rem+env(safe-area-inset-bottom))] md:bottom-8"
    >
      <Link to={href} className="group flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="relative"
        >
          {/* glow halo */}
          <div className="absolute inset-0 rounded-full bg-primary/30 blur-xl group-hover:bg-primary/50 transition-all duration-500 scale-125" />
          {/* button */}
          <div className="relative flex items-center gap-1.5 md:gap-2 pl-3 pr-4 py-2 md:pl-4 md:pr-5 md:py-3 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <MessageCircle className="size-4 md:size-5" />
            <span className="text-xs md:text-sm font-medium tracking-wide">Contact</span>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
