import React from 'react';
import { motion } from 'motion/react';
import { TALENTS } from '../data/content';

export const TalentTreeView = ({ player, unlockTalent, key }: { player: any, unlockTalent: (id: string) => void, key?: string }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto space-y-8 pb-8"
    >
      <div className="text-center">
        <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-2">Talent Tree</h2>
        <p className="text-slate-400 text-sm">Spend Knowledge Points (KP) to permanently enhance your stats.</p>
        <div className="mt-4 inline-block bg-indigo-900/50 border border-indigo-500/50 px-6 py-2 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.3)]">
          <span className="text-indigo-300 font-bold tracking-widest uppercase">Available KP: <span className="text-white text-xl ml-2">{player.skillPoints || 0}</span></span>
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
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {TALENTS.map(talent => {
          const isUnlocked = player.talents?.includes(talent.id);
          const canAfford = (player.skillPoints || 0) >= talent.cost;
          
          return (
            <motion.div 
              variants={{
                hidden: { opacity: 0, scale: 0.9 },
                visible: { opacity: 1, scale: 1 }
              }}
              key={talent.id} 
              className={`relative bg-slate-900 border rounded-2xl p-6 flex flex-col items-center text-center transition-all ${isUnlocked ? 'border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.3)]' : 'border-slate-800'}`}
            >
              <div className={`text-5xl mb-4 p-4 rounded-full border ${isUnlocked ? 'bg-indigo-900/50 border-indigo-500' : 'bg-slate-950 border-slate-800'}`}>
                {talent.icon}
              </div>
              <h3 className="font-black text-lg text-white uppercase tracking-tight mb-1">{talent.name}</h3>
              <p className="text-slate-400 text-sm mb-4 flex-1">{talent.desc}</p>
              
              {isUnlocked ? (
                <div className="w-full py-2 bg-indigo-950 text-indigo-400 font-bold rounded-lg border border-indigo-900 uppercase tracking-widest text-sm">
                  Acquired
                </div>
              ) : (
                <motion.button
                  whileHover={canAfford ? { scale: 1.05 } : {}}
                  whileTap={canAfford ? { scale: 0.95 } : {}}
                  onClick={() => unlockTalent(talent.id)}
                  disabled={!canAfford}
                  className={`w-full py-2 font-bold rounded-lg uppercase tracking-widest text-sm transition-colors ${canAfford ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                >
                  Unlock ({talent.cost} KP)
                </motion.button>
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
};
