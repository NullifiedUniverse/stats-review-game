import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const AbyssView = ({ startAbyss, key }: { startAbyss: () => void, key?: string }) => {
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
      className="max-w-4xl mx-auto space-y-8 pb-8"
    >
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-purple-400 to-purple-900 uppercase tracking-widest drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">
          Endless Abyss
        </h2>
        <p className="text-purple-300 max-w-2xl mx-auto text-lg">
          Descend into the infinite void. Face increasingly difficult enemies, collect powerful relics, and see how deep you can go.
        </p>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={startAbyss}
          className="bg-purple-900 hover:bg-purple-800 border-2 border-purple-500 text-white font-black text-2xl py-6 px-12 rounded-2xl uppercase tracking-widest shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:shadow-[0_0_50px_rgba(168,85,247,0.6)] transition-all hover:scale-105"
        >
          Enter the Abyss
        </button>
      </div>

      <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-2xl p-6 shadow-xl mt-12">
        <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-6 text-center">Hall of Fame</h3>
        {leaderboard.length === 0 ? (
          <p className="text-center text-slate-500 italic">No runs recorded yet. Be the first!</p>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((run, idx) => (
              <div key={run.id} className="flex items-center justify-between bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                <div className="flex items-center gap-4">
                  <span className={`text-xl font-black ${idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-orange-400' : 'text-slate-500'}`}>
                    #{idx + 1}
                  </span>
                  <span className="font-bold text-white">{run.displayName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 uppercase tracking-widest">Depth</span>
                  <span className="text-2xl font-black text-purple-400">{run.depth}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
