import React from 'react';
import { motion } from 'motion/react';
import { TALENTS } from '../data/content';

export const TalentTreeView = ({ player, unlockTalent }: { player: any, unlockTalent: (id: string) => void }) => {
  const offensive = TALENTS.filter(t => ['dmg_1', 'crit_1'].includes(t.id));
  const defensive = TALENTS.filter(t => ['hp_1', 'mp_1'].includes(t.id));
  const utility = TALENTS.filter(t => ['gold_1'].includes(t.id));

  const TalentCard = ({ talent }: { talent: any, key?: any }) => {
    const isUnlocked = player.talents?.includes(talent.id);
    const canAfford = (player.skillPoints || 0) >= talent.cost;
    
    return (
      <motion.div 
        variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } }}
        className={`relative glass-panel rounded-3xl p-6 flex flex-col items-center text-center transition-all border
          ${isUnlocked ? 'border-indigo-400 bg-indigo-50/30 shadow-lg' : 'border-slate-200'}`}
      >
        <div className={`text-4xl mb-4 w-16 h-16 flex items-center justify-center rounded-2xl border transition-all
          ${isUnlocked ? 'bg-indigo-100 border-indigo-300 text-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>
          {talent.icon}
        </div>
        <h3 className="font-black text-slate-800 uppercase tracking-tight mb-1">{talent.name}</h3>
        <p className="text-slate-500 text-xs font-medium mb-6 flex-1 leading-relaxed">{talent.desc}</p>
        
        {isUnlocked ? (
          <div className="w-full py-2 bg-emerald-100 text-emerald-700 font-black rounded-xl uppercase tracking-widest text-[10px] border border-emerald-200 shadow-sm">
            Mastered
          </div>
        ) : (
          <motion.button
            whileHover={canAfford ? { scale: 1.05 } : {}}
            whileTap={canAfford ? { scale: 0.95 } : {}}
            onClick={() => unlockTalent(talent.id)}
            disabled={!canAfford}
            className={`w-full py-2 font-black rounded-xl uppercase tracking-widest text-[10px] transition-all shadow-sm
              ${canAfford 
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-200' 
                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'}`}
          >
            Study ({talent.cost} KP)
          </motion.button>
        )}
      </motion.div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto space-y-12 pb-32"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest mb-2">Research Tree</h2>
        <p className="text-slate-500 font-medium">Invest Knowledge Points (KP) to elevate your academic status.</p>
        <div className="inline-flex items-center gap-3 bg-indigo-50 border border-indigo-100 px-6 py-2 rounded-full shadow-sm">
          <span className="text-indigo-600 font-black tracking-widest uppercase text-sm">Available KP:</span>
          <span className="text-indigo-700 text-2xl font-black font-mono">{player.skillPoints || 0}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <section className="space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
            <span className="w-2 h-2 rounded-full bg-red-400" /> Offensive
          </h3>
          <div className="grid gap-4">
            {offensive.map(t => <TalentCard key={t.id} talent={t} />)}
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
            <span className="w-2 h-2 rounded-full bg-blue-400" /> Defensive
          </h3>
          <div className="grid gap-4">
            {defensive.map(t => <TalentCard key={t.id} talent={t} />)}
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
            <span className="w-2 h-2 rounded-full bg-yellow-400" /> Utility
          </h3>
          <div className="grid gap-4">
            {utility.map(t => <TalentCard key={t.id} talent={t} />)}
          </div>
        </section>
      </div>
    </motion.div>
  );
};
