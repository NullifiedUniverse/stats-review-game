import React from 'react';
import { motion } from 'motion/react';
import { ACHIEVEMENTS } from '../data/content';

export const AchievementsView = ({ player }: { player: any }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-12 pb-32"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest mb-2">Academic Awards</h2>
        <p className="text-slate-500 font-medium">Your research impact and scholarly milestones.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        {[
          { label: 'Bosses Defeated', val: player.stats?.bossesDefeated || 0, icon: '💀', color: 'text-red-600' },
          { label: 'Perfect Parries', val: player.stats?.perfectParries || 0, icon: '🛡️', color: 'text-yellow-600' },
          { label: 'Highest Combo', val: player.stats?.highestCombo || 0, icon: '🔥', color: 'text-orange-600' },
          { label: 'Gold Earned', val: player.stats?.goldEarned || 0, icon: '💰', color: 'text-emerald-600' }
        ].map((stat, i) => (
          <div key={i} className="glass-panel border border-slate-200 p-6 rounded-3xl text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">{stat.icon}</div>
            <div className={`text-3xl font-black ${stat.color} font-mono tracking-tighter`}>{stat.val}</div>
            <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-2">{stat.label}</div>
          </div>
        ))}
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
        className="grid gap-4"
      >
        {ACHIEVEMENTS.map(ach => {
          const isUnlocked = player.achievements?.includes(ach.id);
          return (
            <motion.div 
              variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
              key={ach.id} 
              className={`flex items-center gap-6 p-5 rounded-3xl border transition-all glass-panel
                ${isUnlocked ? 'border-yellow-400 bg-yellow-50/20 shadow-md ring-1 ring-yellow-200' : 'border-slate-100 opacity-40 grayscale blur-[0.5px]'}`}
            >
              <div className={`text-4xl w-20 h-20 flex items-center justify-center rounded-2xl border transition-all
                ${isUnlocked ? 'bg-white border-yellow-200 shadow-inner text-yellow-600' : 'bg-slate-50 border-slate-100 text-slate-300'}`}>
                {ach.icon}
              </div>
              <div className="flex-1">
                <h3 className={`font-black text-xl uppercase tracking-tight ${isUnlocked ? 'text-slate-800' : 'text-slate-400'}`}>
                  {ach.name}
                </h3>
                <p className="text-slate-500 text-sm font-medium mt-1">{ach.desc}</p>
              </div>
              {isUnlocked && (
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-yellow-600 font-black uppercase text-[10px] tracking-widest bg-yellow-100 px-3 py-1 rounded-full border border-yellow-200 shadow-sm">
                    Scholarly Achievement
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
};
