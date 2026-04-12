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
      className="max-w-6xl mx-auto space-y-12 pb-32"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest mb-2">Sacred Formulas</h2>
        <p className="text-slate-500 font-medium max-w-2xl mx-auto">Master the ancient proofs used to bind the statistical entities. Click a research paper to reveal its core logic.</p>
      </div>
      
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
          }
        }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 perspective-1000"
      >
        {GRIMOIRE.map((g, i) => (
          <motion.div 
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            key={i} 
            className="relative h-64 cursor-pointer group"
            onClick={() => setFlipped(flipped === i ? null : i)}
          >
            <motion.div
              className="w-full h-full transform-style-3d transition-transform duration-700 ease-out"
              animate={{ rotateY: flipped === i ? 180 : 0 }}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden glass-panel border border-slate-200 group-hover:border-indigo-400 group-hover:shadow-2xl rounded-[2rem] p-8 flex flex-col items-center justify-center text-center transition-all duration-300">
                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] mb-4 border border-indigo-100">Chap {g.chap}</span>
                <h3 className="font-black text-slate-800 text-xl uppercase tracking-tight leading-tight">{g.name}</h3>
                
                {/* Decorative lines */}
                <div className="mt-6 flex gap-1">
                  <div className="w-8 h-1 rounded-full bg-slate-100" />
                  <div className="w-4 h-1 rounded-full bg-slate-100" />
                  <div className="w-12 h-1 rounded-full bg-slate-100" />
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 glass-panel-dark border border-indigo-500/30 rounded-[2rem] p-6 flex flex-col justify-center items-center shadow-2xl">
                <div className="w-full space-y-3">
                  {g.formulas.map((f, j) => (
                    <motion.code 
                      key={j} 
                      className="block w-full bg-white/5 backdrop-blur-sm p-4 rounded-2xl text-emerald-400 text-sm border border-white/10 font-mono text-center shadow-inner overflow-x-auto whitespace-nowrap scrollbar-hide"
                    >
                      {f}
                    </motion.code>
                  ))}
                </div>
                <span className="mt-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Logic Decrypted</span>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};
