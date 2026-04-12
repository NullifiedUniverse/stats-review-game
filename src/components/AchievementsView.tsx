import React from 'react';
import { motion } from 'motion/react';
import { ACHIEVEMENTS } from '../data/content';

export const AchievementsView = ({ player, key }: { player: any, key?: string }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto space-y-8 pb-8"
    >
      <div className="text-center">
        <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-2">Achievements</h2>
        <p className="text-slate-400 text-sm">Your legacy in the realm of statistics.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center shadow-lg">
          <div className="text-3xl mb-2">💀</div>
          <div className="text-2xl font-black text-white">{player.stats?.bossesDefeated || 0}</div>
          <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Bosses Defeated</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center shadow-lg">
          <div className="text-3xl mb-2">🛡️</div>
          <div className="text-2xl font-black text-white">{player.stats?.perfectParries || 0}</div>
          <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Perfect Parries</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center shadow-lg">
          <div className="text-3xl mb-2">🔥</div>
          <div className="text-2xl font-black text-white">{player.stats?.highestCombo || 0}</div>
          <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Highest Combo</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center shadow-lg">
          <div className="text-3xl mb-2">💰</div>
          <div className="text-2xl font-black text-white">{player.stats?.goldEarned || 0}</div>
          <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Gold Earned</div>
        </div>
      </div>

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
        className="grid gap-4"
      >
        {ACHIEVEMENTS.map(ach => {
          const isUnlocked = player.achievements?.includes(ach.id);
          return (
            <motion.div 
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 }
              }}
              key={ach.id} 
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${isUnlocked ? 'bg-slate-800 border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'bg-slate-900/50 border-slate-800 opacity-50 grayscale'}`}
            >
              <div className="text-4xl bg-black/50 p-3 rounded-xl border border-slate-700">{ach.icon}</div>
              <div className="flex-1">
                <h3 className={`font-black text-lg uppercase tracking-tight ${isUnlocked ? 'text-yellow-400' : 'text-slate-400'}`}>{ach.name}</h3>
                <p className="text-slate-400 text-sm">{ach.desc}</p>
              </div>
              {isUnlocked && <div className="text-yellow-500 font-bold uppercase text-sm tracking-widest px-4">Unlocked</div>}
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
};
