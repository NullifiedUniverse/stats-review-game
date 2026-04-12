import React from 'react';
import { motion } from 'motion/react';
import { ENEMIES } from '../data/content';

export const MenuView = ({ startFight, playerStats }: { startFight: (idx: number) => void; playerStats?: any; key?: string }) => {
  // Calculate adaptive difficulty multiplier
  const winStreak = playerStats?.winStreak || 0;
  const difficultyMultiplier = 1 + (winStreak * 0.05);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto pb-12"
    >
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500 uppercase tracking-tighter">
            Select Target
          </h2>
          <p className="text-slate-400 mt-2 font-mono text-sm">
            Choose your next hunt. Difficulty adapts to your performance.
          </p>
        </div>
        
        <div className="bg-slate-900/80 backdrop-blur border border-slate-700 px-4 py-2 rounded-xl flex items-center gap-4 shadow-lg">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Win Streak</span>
            <span className="text-orange-400 font-black text-xl leading-none">{winStreak} 🔥</span>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Threat Level</span>
            <span className="text-red-400 font-black text-xl leading-none">{(difficultyMultiplier * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1
            }
          }
        }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {ENEMIES.map((e, i) => {
          const scaledHp = Math.floor(e.hp * difficultyMultiplier);
          
          return (
            <motion.button
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              whileHover={{ scale: 1.03, y: -5 }}
              whileTap={{ scale: 0.98 }}
              key={i}
              onClick={() => startFight(i)}
              className={`flex flex-col bg-gradient-to-br ${e.theme} border border-slate-700 hover:border-pink-500 rounded-3xl transition-all group text-left shadow-2xl overflow-hidden relative h-64`}
            >
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500 z-0" />
              
              {/* Decorative background element */}
              <div className="absolute -right-10 -bottom-10 text-9xl opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-500 z-0 rotate-12 pointer-events-none">
                {e.icon}
              </div>

              <div className="relative z-10 p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-auto">
                  <div className="text-5xl bg-black/40 p-3 rounded-2xl border border-white/10 backdrop-blur-md shadow-inner">
                    {e.icon}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs bg-pink-500/20 border border-pink-500/30 text-pink-300 font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-[0_0_10px_rgba(236,72,153,0.2)]">
                      Chapter {e.chap}
                    </span>
                    <span className="text-xs bg-red-500/20 border border-red-500/30 text-red-300 font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                      <span>HP</span>
                      <span className={difficultyMultiplier > 1 ? 'text-red-400' : ''}>{scaledHp}</span>
                    </span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h3 className="font-black text-2xl text-white uppercase tracking-tight drop-shadow-md mb-1 group-hover:text-pink-400 transition-colors">
                    {e.name}
                  </h3>
                  <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed drop-shadow-sm font-medium">
                    {e.lore}
                  </p>
                </div>
              </div>
              
              {/* Hover highlight line */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-violet-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 z-20" />
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
};
