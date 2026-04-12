import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { doc, onSnapshot, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { Question, generateQuestion } from '../lib/mathGen';
import { playSound, vibrate } from '../lib/audio';

export const RaidBattleView = ({
  raidId,
  userId,
  leaveRaid,
  modal,
  setModal
}: {
  raidId: string;
  userId: string | null;
  leaveRaid: () => void;
  modal: string;
  setModal: (m: 'none' | 'inventory' | 'shop' | 'pause') => void;
}) => {
  const [raid, setRaid] = useState<any>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const startTimeRef = useRef(Date.now());
  
  // Team Sync Timer (30s)
  const syncTime = 30;
  const [timeLeft, setTimeLeft] = useState(syncTime);

  useEffect(() => {
    if (!raidId) return;
    const unsubscribe = onSnapshot(doc(db, 'raids', raidId), (docSnap) => {
      if (docSnap.exists()) {
        setRaid(docSnap.data());
      } else {
        leaveRaid();
      }
    });
    return () => unsubscribe();
  }, [raidId, leaveRaid]);

  useEffect(() => {
    setQuestion(generateQuestion("8.1"));
    startTimeRef.current = Date.now();
    setTimeLeft(syncTime);
  }, []);

  useEffect(() => {
    if (!raid || raid.status !== 'active' || modal !== 'none' || raid.bossHp <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0.1) {
          // Sync Failed - Boss AoE attack logic could go here
          return syncTime;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [raid, modal]);

  const handleStrike = async (opt: any, idx: number, timeTaken: number) => {
    if (!question || !raid || !userId) return;

    const raidRef = doc(db, 'raids', raidId);

    if (opt.right) {
      const isParry = timeTaken <= 2.0;
      const multiplier = 1 + ((raid.combo || 0) * 0.1);
      const baseDmg = opt.dmg || 50;
      const finalDmg = Math.floor(baseDmg * multiplier * (isParry ? 1.5 : 1));

      if (isParry) {
        playSound('crit');
        vibrate([100, 50, 100]);
      } else {
        playSound('hit');
        vibrate(50);
      }

      try {
        await updateDoc(raidRef, {
          bossHp: increment(-finalDmg),
          combo: increment(1),
          updatedAt: serverTimestamp()
        });
      } catch (e) {
        console.error("Error updating raid:", e);
      }

      setTimeout(() => {
        setQuestion(generateQuestion("8.1"));
        startTimeRef.current = Date.now();
        // Don't reset timeLeft here, it's a team-wide sync timer
      }, 500);

    } else {
      // Miss
      playSound('error');
      vibrate(200);
      
      const dmg = 50; // Shared damage logic
      
      const updatedPlayers = raid.players.map((p: any) => {
        if (p.uid === userId) {
          return { ...p, hp: Math.max(0, p.hp - dmg) };
        }
        return p;
      });

      try {
        await updateDoc(raidRef, {
          players: updatedPlayers,
          combo: 0,
          updatedAt: serverTimestamp()
        });
      } catch (e) {
        console.error("Error updating raid:", e);
      }

      setTimeout(() => {
        setQuestion(generateQuestion("8.1"));
        startTimeRef.current = Date.now();
      }, 1000);
    }
  };

  if (!raid || !question) return <div className="flex items-center justify-center h-full text-white font-black uppercase tracking-widest animate-pulse">Initializing Neural Link...</div>;

  return (
    <div className="flex flex-col h-full w-full relative rounded-2xl overflow-hidden bg-gradient-to-b from-red-950 to-slate-900 shadow-inner">
      {/* Combo Counter */}
      <AnimatePresence>
        {raid.combo > 1 && (
          <motion.div 
            initial={{ scale: 0, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute top-32 right-8 z-30 pointer-events-none"
          >
            <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-red-500 drop-shadow-lg italic uppercase tracking-tighter">
              {raid.combo}x SYNERGY
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Boss HUD */}
      <div className="glass-panel-dark p-4 rounded-2xl flex items-center justify-between shadow-2xl shrink-0 z-20 m-4 border border-red-500/20">
        <div>
          <h3 className="font-black text-red-500 uppercase tracking-tight text-xl">Anomalous Subject</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full font-black uppercase tracking-widest border border-red-500/30">Raid Rank S</span>
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold tracking-tighter">Status: {raid.status}</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button onClick={leaveRaid} className="text-slate-400 hover:text-white text-[10px] font-black uppercase tracking-widest underline transition-colors">Flee Raid</button>
          <div className="w-48">
            <div className="flex justify-between text-[10px] font-black text-red-400 uppercase tracking-widest mb-1 px-1">
              <span>Hostility</span>
              <span>{Math.max(0, raid.bossHp)} HP</span>
            </div>
            <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden border border-white/5 relative">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-600 to-orange-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" 
                initial={{ width: '100%' }}
                animate={{ width: `${Math.max(0, (raid.bossHp/raid.maxBossHp)*100)}%` }}
                transition={{ type: 'spring', bounce: 0.2 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Players HUD */}
      <div className="flex justify-center gap-4 px-4 mt-2 shrink-0 z-20">
        {raid.players.map((p: any) => (
          <div key={p.uid} className={`glass-panel-dark border ${p.uid === userId ? 'border-indigo-500/50' : 'border-white/10'} p-3 rounded-2xl w-full max-w-xs flex flex-col gap-2`}>
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-black text-white uppercase tracking-tight truncate max-w-[100px]">{p.displayName} {p.uid === userId && '👤'}</span>
              <span className="text-[10px] font-mono text-slate-400">{p.hp} HP</span>
            </div>
            <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]"
                animate={{ width: `${Math.max(0, (p.hp/p.maxHp)*100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Team Sync Timer Bar */}
      <div className="px-8 mt-4 shrink-0 z-20">
        <div className="flex justify-between text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">
          <span>Neural Sync Status</span>
          <span className={timeLeft < 5 ? 'text-red-500 animate-pulse' : ''}>{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="h-1 w-full bg-black/20 rounded-full overflow-hidden">
          <motion.div 
            className={`h-full transition-all duration-100 ${timeLeft < 5 ? 'bg-red-500' : 'bg-indigo-500'}`}
            initial={{ width: '100%' }}
            animate={{ width: `${(timeLeft / syncTime) * 100}%` }}
          />
        </div>
      </div>

      {/* Arena */}
      <div className="flex-1 flex flex-col justify-center items-center text-center p-8 min-h-[250px] relative z-10">
        <motion.div 
          animate={{ y: [0, -15, 0], scale: raid.bossHp < raid.maxBossHp / 2 ? [1, 1.1, 1] : 1 }}
          transition={{ y: { repeat: Infinity, duration: 3, ease: "easeInOut" }, scale: { repeat: Infinity, duration: 0.5 } }}
          className="text-9xl mb-12 drop-shadow-[0_0_60px_rgba(239,68,68,0.4)]"
        >
          👹
        </motion.div>

        {raid.status === 'waiting' ? (
          <div className="glass-panel p-8 rounded-[2.5rem] border border-white/10 max-w-md shadow-2xl">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <p className="text-xl font-black text-white uppercase tracking-widest animate-pulse">Synchronizing Peers...</p>
          </div>
        ) : raid.bossHp <= 0 ? (
          <div className="glass-panel border-emerald-500/50 p-10 rounded-[3rem] max-w-lg shadow-2xl bg-emerald-500/5">
            <p className="text-4xl font-black text-emerald-400 uppercase tracking-tighter mb-6 italic">DEFENSE SHATTERED</p>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={leaveRaid} 
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 px-12 rounded-2xl uppercase tracking-widest shadow-xl shadow-emerald-900/20 transition-all"
            >
              Collect Research Grant
            </motion.button>
          </div>
        ) : (
          <div className="glass-panel-dark p-8 rounded-[2.5rem] shadow-2xl relative border border-white/10 max-w-2xl w-full">
            <p className="text-xl md:text-2xl font-bold text-white leading-relaxed italic text-balance">"{question.q}"</p>
          </div>
        )}
      </div>

      {/* Answers */}
      {raid.status === 'active' && raid.bossHp > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0 pb-8 z-20 px-8 max-w-4xl mx-auto w-full">
          {question.opts.map((opt, i) => (
            <motion.button 
              key={i} 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStrike(opt, i, (Date.now() - startTimeRef.current) / 1000)}
              className="bg-white/10 hover:bg-red-600 text-white border-2 border-white/5 hover:border-red-400 p-5 rounded-2xl font-bold text-sm transition-all shadow-lg text-center relative group overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative z-10 text-balance">{opt.text}</span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
};
