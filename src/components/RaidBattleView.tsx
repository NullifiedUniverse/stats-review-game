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
  const [hitAnim, setHitAnim] = useState<'none' | 'slash' | 'smash' | 'miss'>('none');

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
  }, []);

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
      }, 500);

    } else {
      // Miss
      playSound('error');
      vibrate(200);
      
      const dmg = 100;
      
      // Update player HP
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

  if (!raid || !question) return <div className="flex items-center justify-center h-full text-white">Loading Raid...</div>;

  const myPlayer = raid.players.find((p: any) => p.uid === userId);
  const otherPlayer = raid.players.find((p: any) => p.uid !== userId);

  return (
    <div className="flex flex-col h-full relative rounded-2xl overflow-hidden bg-gradient-to-b from-red-950 to-black">
      {/* Combo Counter */}
      <AnimatePresence>
        {raid.combo > 1 && (
          <motion.div 
            initial={{ scale: 0, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute top-32 right-4 z-30 pointer-events-none"
          >
            <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-red-600 drop-shadow-[0_0_10px_rgba(255,0,0,0.8)] italic">
              {raid.combo}x TEAM COMBO!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Boss HUD */}
      <div className="bg-slate-900/90 backdrop-blur border border-red-900/50 p-4 rounded-2xl flex items-center justify-between shadow-2xl shrink-0 z-20 m-2">
        <div>
          <h3 className="font-black text-red-500 uppercase tracking-widest text-lg">Raid Boss</h3>
          <div className="text-xs text-slate-400 font-mono mt-1">Status: {raid.status}</div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={leaveRaid} className="bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-xs uppercase font-bold text-slate-300">Flee</button>
          <div className="text-right w-full max-w-[200px]">
            <div className="text-red-400 font-mono text-sm mb-1 font-bold">{Math.max(0, raid.bossHp)} / {raid.maxBossHp} HP</div>
            <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-600 to-orange-500" 
                initial={{ width: '100%' }}
                animate={{ width: `${Math.max(0, (raid.bossHp/raid.maxBossHp)*100)}%` }}
                transition={{ type: 'spring', bounce: 0.2 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Players HUD */}
      <div className="flex justify-between px-4 mt-2 shrink-0 z-20">
        {raid.players.map((p: any) => (
          <div key={p.uid} className={`bg-slate-900/80 border ${p.uid === userId ? 'border-pink-500' : 'border-slate-700'} p-2 rounded-lg w-[48%]`}>
            <div className="text-xs font-bold text-white mb-1 truncate">{p.displayName} {p.uid === userId && '(You)'}</div>
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-500 transition-all"
                style={{ width: `${Math.max(0, (p.hp/p.maxHp)*100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Arena */}
      <div className="flex-1 flex flex-col justify-center items-center text-center p-4 min-h-[250px] relative z-10">
        <motion.div 
          animate={{ y: [0, -10, 0] }}
          transition={{ y: { repeat: Infinity, duration: 2, ease: "easeInOut" } }}
          className="text-9xl mb-8 drop-shadow-[0_0_50px_rgba(220,38,38,0.6)] relative"
        >
          👹
        </motion.div>

        {raid.status === 'waiting' ? (
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 rounded-2xl max-w-2xl shadow-2xl w-full">
            <p className="text-xl font-bold text-white animate-pulse">Waiting for another player...</p>
          </div>
        ) : raid.bossHp <= 0 ? (
          <div className="bg-green-900/80 backdrop-blur-md border border-green-500 p-6 rounded-2xl max-w-2xl shadow-2xl w-full">
            <p className="text-2xl font-black text-green-400 uppercase tracking-widest">Boss Defeated!</p>
            <button onClick={leaveRaid} className="mt-4 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg uppercase tracking-widest">Claim Rewards</button>
          </div>
        ) : (
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 rounded-2xl max-w-2xl shadow-2xl w-full relative">
            <p className="text-lg md:text-xl font-bold text-white leading-relaxed">{question.q}</p>
          </div>
        )}
      </div>

      {/* Answers */}
      {raid.status === 'active' && raid.bossHp > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0 pb-4 z-20 px-4">
          {question.opts.map((opt, i) => (
            <motion.button 
              key={i} 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStrike(opt, i, (Date.now() - startTimeRef.current) / 1000)}
              className="bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 hover:border-red-500 p-5 rounded-xl font-mono text-sm transition-colors shadow-lg group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="text-white font-bold block relative z-10">{opt.text}</span>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
};
