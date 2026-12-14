import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';
import type { Wish } from '../../types/wish';

interface WishCardProps {
  wish: Wish | null;
  onClose: () => void;
}

export function WishCard({ wish, onClose }: WishCardProps) {
  return (
    <AnimatePresence>
      {wish && (
        <motion.div
          className="fixed inset-0 z-20 flex items-center justify-center p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/35 backdrop-blur-sm" />

          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={`Пожелание от ${wish.author}`}
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
            className="relative w-full max-w-md rounded-3xl border border-white/20 bg-slate-900/80 p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl"
          >
            <button
              onClick={onClose}
              aria-label="Закрыть карточку"
              className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white/70 transition hover:bg-white/20 hover:text-white"
            >
              <X size={19} />
            </button>

            <div className="mb-6 flex justify-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 shadow-lg"
                style={{ backgroundColor: wish.color, boxShadow: `0 0 35px ${wish.color}66` }}
              >
                <Sparkles size={27} className="text-white" />
              </div>
            </div>

            <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">
              Новогоднее желание
            </p>
            <h2 className="mb-5 text-center font-serif text-2xl text-white">{wish.author}</h2>
            <p className="text-center text-lg leading-relaxed text-slate-200">«{wish.message}»</p>

            <div className="mt-8 flex items-center justify-center gap-2 text-rose-300">
              <Heart size={16} fill="currentColor" />
              <span className="text-sm">Пусть сбудется!</span>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
