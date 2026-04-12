import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export type Toast = {
  id: string;
  msg: string;
  type: 'info' | 'success' | 'error' | 'warn';
};

export const ToastContainer = ({ toasts }: { toasts: Toast[] }) => {
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none w-full max-w-sm px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`p-3 rounded-lg border font-bold text-sm shadow-xl flex items-center justify-center text-center
              ${
                t.type === 'error'
                  ? 'bg-red-900/90 border-red-500 text-red-100'
                  : t.type === 'success'
                  ? 'bg-green-900/90 border-green-500 text-green-100'
                  : t.type === 'warn'
                  ? 'bg-yellow-900/90 border-yellow-500 text-yellow-100'
                  : 'bg-slate-800/90 border-slate-500 text-white'
              }`}
          >
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
