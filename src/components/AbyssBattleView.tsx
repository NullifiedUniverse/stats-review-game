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
  
  const baseEnrageTime = 10;
  const enrageTime = baseEnrageTime + (relics.includes('relic_2') ? 3 : 0);
  
  const [timeLeft, setTimeLeft] = useState(enrageTime);
  const startTimeRef = useRef(Date.now());
  const [hitAnim, setHitAnim] = useState<'none' | 'slash' | 'smash' | 'miss'>('none');

  // Generate enemy based on depth
  const generateEnemy = (currentDepth: number) => {
    const hp = 100 + (currentDepth * 50);
    setMaxEnemyHp(hp);
    setEnemyHp(hp);
    const chap = currentDepth % 2 === 0 ? "7.2" : "6.1"; // Alternate chapters for abyss
    setQuestion(generateQuestion(chap));
    setTimeLeft(enrageTime);
    startTimeRef.current = Date.now();
  };

  useEffect(() => {
    generateEnemy(depth);
  }, [depth]);

  useEffect(() => {
    if (modal !== 'none' || choosingRelic) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [question, enrageTime, modal, choosingRelic]);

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
        // Enemy Defeated
        playSound('buy');
        
        if (depth % 3 === 0) {
          // Offer relic every 3 depths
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
      // Miss
      setCombo(0);
      playSound('error');
      vibrate(200);
      
      const dmg = 20 + (depth * 10);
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

  if (!question) return null;

  return (
    <div className="flex flex-col h-full relative rounded-2xl overflow-hidden bg-gradient-to-b from-purple-900 to-black">
      {/* HUD */}
      <div className="bg-slate-900/90 backdrop-blur border border-purple-900/50 p-4 rounded-2xl flex items-center justify-between shadow-2xl shrink-0 z-20 m-2">
        <div>
          <h3 className="font-black text-purple-400 uppercase tracking-widest text-lg">Abyss Entity</h3>
          <div className="text-xs text-slate-400 font-mono mt-1">Depth: {depth}</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button onClick={() => setModal('inventory')} className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-xl" title="Inventory">🎒</button>
            <button onClick={() => setModal('pause')} className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-xl" title="Pause">⏸️</button>
          </div>
          <div className="text-right w-full max-w-[150px]">
            <div className="text-purple-400 font-mono text-sm mb-1 font-bold">{Math.ceil(enemyHp)} / {maxEnemyHp} HP</div>
            <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-600 to-purple-400" 
                initial={{ width: '100%' }}
                animate={{ width: `${Math.max(0, (enemyHp/maxEnemyHp)*100)}%` }}
                transition={{ type: 'spring', bounce: 0.2 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Enrage Timer */}
      <div className="mt-2 px-6 shrink-0 z-20">
        <div className="flex justify-between text-[10px] font-mono font-bold text-slate-500 mb-1 uppercase">
          <span>Enrage Timer</span>
          <span className={timeLeft < 3 ? 'text-red-500 animate-pulse' : ''}>{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-100 ${timeLeft < 3 ? 'bg-red-500' : 'bg-purple-500'}`}
            style={{ width: `${(timeLeft / enrageTime) * 100}%` }}
          />
        </div>
      </div>

      {/* Arena */}
      <div className="flex-1 flex flex-col justify-center items-center text-center p-4 min-h-[250px] relative z-10">
        <motion.div 
          animate={{ y: [0, -10, 0], scale: timeLeft < 3 ? [1, 1.1, 1] : 1 }}
          transition={{ y: { repeat: Infinity, duration: 2, ease: "easeInOut" }, scale: { repeat: Infinity, duration: 0.5 } }}
          className="text-8xl mb-8 drop-shadow-[0_0_30px_rgba(168,85,247,0.4)] relative"
        >
          👁️‍🗨️
        </motion.div>

        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 rounded-2xl max-w-2xl shadow-2xl w-full relative">
          <p className="text-lg md:text-xl font-bold text-white leading-relaxed">{question.q}</p>
        </div>
      </div>

      {/* Answers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0 pb-4 z-20 px-4">
        {question.opts.map((opt, i) => (
          <motion.button 
            key={i} 
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleStrike(opt, i, (Date.now() - startTimeRef.current) / 1000)}
            className="bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 hover:border-purple-500 p-5 rounded-xl font-mono text-sm transition-colors shadow-lg group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="text-white font-bold block relative z-10">{opt.text}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
