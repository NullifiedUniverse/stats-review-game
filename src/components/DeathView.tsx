import React from 'react';
import { motion } from 'motion/react';

export const DeathView = ({ 
  reset,
  respawn,
  lastExplanation
}: { 
  reset: () => void;
  respawn: () => void;
  lastExplanation: string;
  key?: string;
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center h-full text-center space-y-8 max-w-lg mx-auto px-4"
    >
      <motion.h2 
        initial={{ y: -20 }}
        animate={{ y: 0 }}
        className="text-7xl font-black text-red-600 uppercase tracking-tighter drop-shadow-[0_0_20px_rgba(220,38,38,0.5)]"
      >
        Cooked.
      </motion.h2>
      
      <div className="bg-slate-900 border border-red-900/50 p-6 rounded-2xl shadow-2xl w-full">
        <h3 className="text-red-400 font-bold uppercase tracking-widest mb-2 text-sm">Post-Death Analytics</h3>
        <p className="text-slate-300 text-lg leading-relaxed">
          {lastExplanation || "You failed the stat check. Read the Grimoire next time."}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={respawn}
          className="flex-1 bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-500 hover:to-yellow-500 text-white font-black uppercase tracking-widest px-6 py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(234,88,12,0.4)]"
        >
          Respawn (100G)
        </motion.button>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={reset}
          className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase tracking-widest px-6 py-4 rounded-xl transition-all"
        >
          New Run
        </motion.button>
      </div>
    </motion.div>
  );
};
