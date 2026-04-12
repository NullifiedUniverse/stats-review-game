import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GRIMOIRE } from '../data/content';

export const GrimoireView = () => {
  const [flipped, setFlipped] = useState<number | null>(null);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto space-y-4 pb-8"
    >
      <h2 className="text-2xl font-black text-white uppercase text-center mb-2 tracking-widest">The Formula Grimoire</h2>
      <p className="text-center text-slate-400 text-sm mb-8">Study this. The null hypothesis shows no mercy. Click to flip cards.</p>
      
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
          }
        }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000"
      >
        {GRIMOIRE.map((g, i) => (
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            key={i} 
            className="relative h-48 cursor-pointer group"
            onClick={() => setFlipped(flipped === i ? null : i)}
          >
            <motion.div
              className="w-full h-full transform-style-3d transition-transform duration-500"
              animate={{ rotateY: flipped === i ? 180 : 0 }}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden bg-slate-900 border-2 border-slate-700 group-hover:border-pink-500 rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-xl">
                <span className="text-xs bg-pink-900/50 text-pink-400 px-3 py-1 rounded-full font-mono mb-3">Chapter {g.chap}</span>
                <h3 className="font-black text-white text-lg uppercase tracking-tight">{g.name}</h3>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-800 border-2 border-pink-500 rounded-xl p-4 flex flex-col justify-center shadow-[0_0_15px_rgba(236,72,153,0.3)]">
                <div className="space-y-3">
                  {g.formulas.map((f, j) => (
                    <code key={j} className="block w-full bg-black/80 p-3 rounded text-emerald-400 text-sm border border-slate-700 font-mono text-center shadow-inner">
                      {f}
                    </code>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};
