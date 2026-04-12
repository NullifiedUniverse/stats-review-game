import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const AbyssView = ({ startAbyss }: { startAbyss: () => void }) => {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'abyss_runs'), orderBy('depth', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const runs: any[] = [];
      snapshot.forEach((doc) => {
        runs.push({ id: doc.id, ...doc.data() });
      });
      setLeaderboard(runs);
    }, (error) => {
      console.error("Error fetching leaderboard:", error);
    });

    return () => unsubscribe();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-12 pb-32"
    >
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-indigo-600 to-purple-900 uppercase tracking-widest drop-shadow-sm">
          Recursive Abyss
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg font-medium">
          Descend into the infinite void of edge cases. Face increasingly difficult research subjects and prove your statistical dominance.
        </p>
      </div>

      <div className="flex justify-center">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={startAbyss}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-black text-2xl py-6 px-16 rounded-3xl uppercase tracking-widest shadow-xl shadow-indigo-200 transition-all border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
        >
          Begin Descent
        </motion.button>
      </div>

      <div className="glass-panel border border-slate-200 rounded-[2rem] p-8 shadow-sm mt-12">
        <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-8 text-center">Distinguished Scholars</h3>
        {leaderboard.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-slate-400 font-medium italic">No recorded runs. Be the pioneer.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((run, idx) => (
              <div key={run.id} className="flex items-center justify-between bg-white/50 p-5 rounded-2xl border border-slate-100 hover:border-indigo-300 transition-colors group">
                <div className="flex items-center gap-6">
                  <span className={`text-2xl font-black font-mono ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-slate-400' : idx === 2 ? 'text-orange-400' : 'text-slate-300'}`}>
                    {idx + 1}.
                  </span>
                  <span className="font-black text-slate-700 text-lg uppercase tracking-tight">{run.displayName}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Max Depth</span>
                  <span className="text-3xl font-black text-indigo-600 font-mono tracking-tighter">{run.depth}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
