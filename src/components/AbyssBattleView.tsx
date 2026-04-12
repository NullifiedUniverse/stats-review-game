import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ENEMIES, ABILITIES } from '../data/content';
import { Question, generateQuestion } from '../lib/mathGen';
import { playSound, vibrate } from '../lib/audio';

const RELICS = [
  { id: 'relic_1', name: 'Vampiric Edge', desc: 'Heal 10 HP on hit', icon: '🦇' },
  { id: 'relic_2', name: 'Time Warp', desc: '+3s Enrage Timer', icon: '⏳' },
  { id: 'relic_3', name: 'Mana Spring', desc: '+5 MP on hit', icon: '💧' },
  { id: 'relic_4', name: 'Berserker', desc: '+20 Base Damage', icon: '😡' },
];

export const AbyssBattleView = ({
  player,
  setPlayer,
  endRun,
  modal,
  setModal
}: {
  player: any;
  setPlayer: any;
  endRun: (depth: number) => void;
  modal: string;
  setModal: (m: 'none' | 'inventory' | 'shop' | 'pause') => void;
}) => {
  const [depth, setDepth] = useState(1);
  const [enemyHp, setEnemyHp] = useState(100);
  const [maxEnemyHp, setMaxEnemyHp] = useState(100);
  const [question, setQuestion] = useState<Question | null>(null);
  const [combo, setCombo] = useState(0);
  const [relics, setRelics] = useState<string[]>([]);
  const [choosingRelic, setChoosingRelic] = useState(false);
  const [relicOptions, setRelicOptions] = useState<any[]>([]);
  
  const startTimeRef = useRef(Date.now());

  // Generate enemy based on depth
  const generateEnemy = (currentDepth: number) => {
    const hp = 100 + (currentDepth * 50);
    setMaxEnemyHp(hp);
    setEnemyHp(hp);
    const chap = currentDepth % 2 === 0 ? "7.2" : "6.1"; 
    setQuestion(generateQuestion(chap));
    startTimeRef.current = Date.now();
  };

  useEffect(() => {
    generateEnemy(depth);
  }, [depth]);

  const handleStrike = (opt: any, idx: number, timeTaken: number) => {
    if (!question) return;

    if (opt.right) {
      const isParry = timeTaken <= 2.0;
      const multiplier = 1 + (combo * 0.1);
      
      let baseDmg = opt.dmg || 50;
      if (relics.includes('relic_4')) baseDmg += 20;
      
      const finalDmg = Math.floor(baseDmg * multiplier * (isParry ? 1.5 : 1));

      setEnemyHp(p => Math.max(0, p - finalDmg));
      setCombo(c => c + 1);
      
      // Relic effects
      if (relics.includes('relic_1')) {
        setPlayer((p: any) => ({ ...p, hp: Math.min(p.maxHp, p.hp + 10) }));
      }
      if (relics.includes('relic_3')) {
        setPlayer((p: any) => ({ ...p, mp: Math.min(p.maxMp, p.mp + 5) }));
      }
      
      if (isParry) {
        playSound('crit');
        vibrate([100, 50, 100]);
      } else {
        playSound('hit');
        vibrate(50);
      }
      
      if (enemyHp - finalDmg <= 0) {
        playSound('buy');
        
        if (depth % 3 === 0) {
          const shuffled = [...RELICS].sort(() => 0.5 - Math.random());
          setRelicOptions(shuffled.slice(0, 3));
          setChoosingRelic(true);
        } else {
          setDepth(d => d + 1);
        }
      } else {
        setTimeout(() => {
          const chap = depth % 2 === 0 ? "7.2" : "6.1";
          setQuestion(generateQuestion(chap));
          startTimeRef.current = Date.now();
        }, 500);
      }
    } else {
      setCombo(0);
      playSound('error');
      vibrate(200);
      
      // Increased miss damage in Abyss (No timer means precision is key)
      const dmg = 30 + (depth * 15);
      setPlayer((p: any) => {
        const newHp = Math.max(0, p.hp - dmg);
        if (newHp <= 0) {
          setTimeout(() => endRun(depth), 1000);
        }
        return { ...p, hp: newHp };
      });
      
      setTimeout(() => {
        const chap = depth % 2 === 0 ? "7.2" : "6.1";
        setQuestion(generateQuestion(chap));
        startTimeRef.current = Date.now();
      }, 1000);
    }
  };

  const selectRelic = (relicId: string) => {
    setRelics(prev => [...prev, relicId]);
    setChoosingRelic(false);
    setDepth(d => d + 1);
  };

  if (choosingRelic) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-8 p-4 bg-slate-900">
        <h2 className="text-4xl font-black text-purple-400 uppercase tracking-widest text-center">Choose a Relic</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          {relicOptions.map(relic => (
            <motion.button
              key={relic.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => selectRelic(relic.id)}
              className="bg-slate-800 border-2 border-purple-500/50 hover:border-purple-400 p-6 rounded-2xl flex flex-col items-center text-center gap-4 shadow-xl"
            >
              <div className="text-6xl">{relic.icon}</div>
              <div>
                <h3 className="text-xl font-bold text-white">{relic.name}</h3>
                <p className="text-slate-400 text-sm mt-2">{relic.desc}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full relative rounded-2xl overflow-hidden bg-gradient-to-b from-indigo-950 to-slate-900 shadow-inner">
      
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-10 pointer-events-none select-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[40rem] font-black text-indigo-500/20 rotate-12">∞</div>
      </div>

      {/* Abyss HUD */}
      <div className="glass-panel-dark p-4 rounded-2xl flex items-center justify-between shadow-2xl shrink-0 z-20 m-4 border border-white/10">
        <div>
          <h3 className="font-black text-indigo-400 uppercase tracking-tight text-xl italic">Recursive Entity</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-black uppercase tracking-widest border border-indigo-500/30">Depth {depth}</span>
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold tracking-tighter">Theoretical Limit: Infinite</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex gap-1">
            <button onClick={() => setModal('inventory')} className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors text-xl" title="Inventory">🎒</button>
            <button onClick={() => setModal('pause')} className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors text-xl" title="Pause">⏸️</button>
          </div>
          <div className="w-48">
            <div className="flex justify-between text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1 px-1">
              <span>Entropy</span>
              <span>{Math.ceil(enemyHp)} HP</span>
            </div>
            <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden border border-white/5 relative">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-600 to-purple-500" 
                initial={{ width: '100%' }}
                animate={{ width: `${Math.max(0, (enemyHp/maxEnemyHp)*100)}%` }}
                transition={{ type: 'spring', bounce: 0.2 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Arena */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 p-8">
        
        {/* Enemy Area */}
        <div className="flex flex-col items-center justify-center mb-12">
           <motion.div 
            animate={{ y: [0, -20, 0], rotate: [0, 5, -5, 0] }}
            transition={{ y: { repeat: Infinity, duration: 4, ease: "easeInOut" } }}
            className="text-9xl relative z-20 drop-shadow-[0_0_50px_rgba(99,102,241,0.4)]"
          >
            👁️‍🗨️
          </motion.div>
          <div className="battle-platform bg-indigo-500/10 mt-8" />
        </div>

        {/* Player Dialog Area */}
        <div className="w-full max-w-2xl">
          <div className="glass-panel-dark p-8 rounded-[2.5rem] shadow-2xl relative border border-white/10">
            <p className="text-xl md:text-2xl font-bold text-white leading-relaxed mb-8 text-center drop-shadow-sm italic">
              "{question.q}"
            </p>
            
            {/* Answers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {question.opts.map((opt, i) => (
                <motion.button 
                  key={i} 
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleStrike(opt, i, (Date.now() - startTimeRef.current) / 1000)}
                  className="bg-white/10 hover:bg-indigo-500 text-white border-2 border-white/5 hover:border-indigo-400 p-5 rounded-2xl font-bold text-sm transition-all shadow-lg text-center relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative z-10">{opt.text}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
