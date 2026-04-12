import React from 'react';
import { motion } from 'motion/react';
import { ENEMIES } from '../data/content';

export const MenuView = ({ startFight, playerStats, startDungeon }: { startFight: (idx: number) => void; playerStats?: any; startDungeon: () => void }) => {
  // Calculate adaptive difficulty multiplier
  const winStreak = playerStats?.winStreak || 0;
  const difficultyMultiplier = 1 + (winStreak * 0.05);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto pb-32"
    >
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-500 uppercase tracking-tighter">
            Academic Lobby
          </h2>
          <p className="text-slate-500 mt-2 font-mono text-sm font-medium">
            Choose a quick research topic or embark on a full-scale expedition.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startDungeon}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-black px-8 py-3 rounded-2xl uppercase tracking-widest shadow-xl shadow-indigo-100 flex items-center gap-2"
          >
            <span>🚀</span> Start Expedition
          </motion.button>

          <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-4 shadow-md h-full">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Streak</span>
              <span className="text-orange-500 font-black text-xl leading-none">{winStreak} 🔥</span>
            </div>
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
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
              key={i}
              onClick={() => startFight(i)}
              className="flex flex-col glass-panel rounded-3xl transition-all group text-left overflow-hidden relative h-64 border border-slate-200 hover:border-indigo-400 shadow-sm hover:shadow-xl"
            >
              <div className="relative z-10 p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-auto">
                  <motion.div 
                    layoutId={`enemy-icon-${e.id}`}
                    className="text-6xl drop-shadow-md z-20"
                  >
                    {e.icon}
                  </motion.div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs bg-indigo-50 text-indigo-600 font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-sm border border-indigo-100">
                      Chapter {e.chap}
                    </span>
                    <span className="text-xs bg-emerald-50 text-emerald-600 font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border border-emerald-100">
                      <span>HP</span>
                      <span className={difficultyMultiplier > 1 ? 'text-red-500' : ''}>{scaledHp}</span>
                    </span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h3 className="font-black text-2xl text-slate-800 uppercase tracking-tight mb-1 group-hover:text-indigo-600 transition-colors">
                    {e.name}
                  </h3>
                  <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed font-medium">
                    {e.lore}
                  </p>
                </div>
              </div>
              
              {/* Hover highlight line */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 z-20" />
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
};
