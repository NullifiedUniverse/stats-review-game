import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ENEMIES, ABILITIES } from '../data/content';
import { Question } from '../lib/mathGen';

type BattleProps = {
  bossIdx: number;
  enemyHp: number;
  maxEnemyHp: number;
  player: any;
  question: Question;
  castAbility: (abi: string) => void;
  handleStrike: (opt: any, idx: number, timeTaken: number) => void;
  removedOpts: number[];
  combo: number;
  enrageTime: number;
  modal: string;
  setModal: (m: 'none' | 'inventory' | 'shop' | 'pause') => void;
};

export const BattleView = ({
  bossIdx,
  enemyHp,
  maxEnemyHp,
  player,
  question,
  castAbility,
  handleStrike,
  removedOpts,
  combo,
  enrageTime,
  modal,
  setModal
}: BattleProps) => {
  const boss = ENEMIES[bossIdx];
  const [timeLeft, setTimeLeft] = useState(enrageTime);
  const startTimeRef = useRef(Date.now());
  const [hitAnim, setHitAnim] = useState<'none' | 'slash' | 'smash' | 'miss' | 'parry' | 'cast'>('none');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
    setTimeLeft(enrageTime);
  }, [question, enrageTime]);

  useEffect(() => {
    if (modal !== 'none') return; // Pause timer when modal is open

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
  }, [question, enrageTime, modal]);

  // Scratchpad logic
  useEffect(() => {
    if (showScratchpad && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#ec4899'; // pink-500
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
      }
    }
  }, [showScratchpad]);

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };
  const endDraw = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.beginPath();
    }
  };
  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearScratchpad = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const onOptionClick = (opt: any, idx: number) => {
    const timeTaken = (Date.now() - startTimeRef.current) / 1000;
    
    // Trigger animation
    if (opt.right) {
      if (timeTaken <= 2.0) {
        setHitAnim('parry');
      } else {
        const anims = ['slash', 'smash'] as const;
        setHitAnim(anims[Math.floor(Math.random() * anims.length)]);
      }
    } else {
      setHitAnim('miss');
    }
    setTimeout(() => setHitAnim('none'), 500);

    handleStrike(opt, idx, timeTaken);
  };

  const onCastAbility = (abiId: string) => {
    setHitAnim('cast');
    setTimeout(() => setHitAnim('none'), 800);
    castAbility(abiId);
  };

  // Determine hit animation variants
  const getEnemyAnim = () => {
    if (hitAnim === 'slash') return { x: [-30, 30, -15, 15, 0], rotate: [-15, 15, -5, 5, 0], filter: ['brightness(1)', 'brightness(2) hue-rotate(90deg)', 'brightness(1)'] };
    if (hitAnim === 'smash') return { y: [0, 30, -15, 0], scale: [1, 0.7, 1.2, 1], filter: ['brightness(1)', 'brightness(3)', 'brightness(1)'] };
    if (hitAnim === 'parry') return { scale: [1, 1.5, 0.8, 1], rotate: [0, 360], filter: ['brightness(1)', 'brightness(4) contrast(2)', 'brightness(1)'] };
    if (hitAnim === 'cast') return { filter: ['brightness(1)', 'hue-rotate(180deg) brightness(2)', 'brightness(1)'], scale: [1, 0.9, 1.1, 1] };
    if (hitAnim === 'miss') return { x: [0, -10, 10, -10, 10, 0], filter: ['brightness(1)', 'saturate(0) brightness(0.5)', 'brightness(1)'] };
    return { y: [0, -10, 0], scale: timeLeft < 3 ? [1, 1.1, 1] : 1 };
  };

  return (
    <div className={`flex flex-col h-full relative rounded-2xl overflow-hidden bg-gradient-to-b ${boss.theme || 'from-slate-900 to-black'}`}>
      
      {/* Dynamic Background Overlay */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none z-0" />

      {/* Combo Counter */}
      <AnimatePresence>
        {combo > 1 && (
          <motion.div 
            initial={{ scale: 0, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute top-20 right-4 z-30 pointer-events-none"
          >
            <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-orange-600 drop-shadow-[0_0_10px_rgba(255,165,0,0.8)] italic">
              {combo}x COMBO!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enemy HUD */}
      <div className="bg-slate-900/90 backdrop-blur border border-red-900/50 p-4 rounded-2xl flex items-center justify-between shadow-2xl shrink-0 z-20 m-2">
        <div>
          <h3 className="font-black text-red-500 uppercase tracking-widest text-lg">{boss.name}</h3>
          <div className="text-xs text-slate-400 font-mono mt-1">Target Locked</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button onClick={() => setModal('inventory')} className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-xl" title="Inventory">🎒</button>
            <button onClick={() => setModal('shop')} className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-xl" title="Shop">🛒</button>
            <button onClick={() => setModal('pause')} className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-xl" title="Pause">⏸️</button>
          </div>
          <div className="text-right w-full max-w-[150px]">
            <div className="text-red-400 font-mono text-sm mb-1 font-bold">{Math.ceil(enemyHp)} / {maxEnemyHp} HP</div>
            <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-600 to-red-400" 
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
            className={`h-full transition-all duration-100 ${timeLeft < 3 ? 'bg-red-500' : 'bg-yellow-500'}`}
            style={{ width: `${(timeLeft / enrageTime) * 100}%` }}
          />
        </div>
      </div>

      {/* Arena */}
      <div className="flex-1 flex flex-col justify-center items-center text-center p-4 min-h-[250px] relative z-10">
        <motion.div 
          animate={getEnemyAnim()}
          transition={hitAnim === 'none' 
            ? { y: { repeat: Infinity, duration: 2, ease: "easeInOut" }, scale: { repeat: Infinity, duration: 0.5 } }
            : { duration: 0.3 }
          }
          className="text-8xl mb-8 drop-shadow-[0_0_30px_rgba(236,72,153,0.4)] relative"
        >
          {boss.icon}
          
          {/* Hit effect overlays */}
          <AnimatePresence>
            {hitAnim === 'slash' && (
              <motion.div 
                initial={{ opacity: 1, scale: 0.5, rotate: -45 }}
                animate={{ opacity: 0, scale: 2, rotate: -45 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/50 rounded-full blur-md pointer-events-none"
              />
            )}
            {hitAnim === 'smash' && (
              <motion.div 
                initial={{ opacity: 1, scale: 0 }}
                animate={{ opacity: 0, scale: 3 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-yellow-400/50 rounded-full blur-xl pointer-events-none"
              />
            )}
            {hitAnim === 'parry' && (
              <motion.div 
                initial={{ opacity: 1, scale: 0, rotate: 0 }}
                animate={{ opacity: 0, scale: 4, rotate: 180 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-gradient-to-tr from-yellow-300 to-pink-500 rounded-full blur-xl pointer-events-none mix-blend-screen"
              />
            )}
            {hitAnim === 'cast' && (
              <motion.div 
                initial={{ opacity: 1, scale: 2, y: -100 }}
                animate={{ opacity: 0, scale: 0, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-blue-500/50 rounded-full blur-2xl pointer-events-none mix-blend-screen"
              />
            )}
          </AnimatePresence>
        </motion.div>

        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 p-6 rounded-2xl max-w-2xl shadow-2xl w-full relative">
          <button 
            onClick={() => setShowScratchpad(!showScratchpad)}
            className="absolute -top-3 -right-3 bg-slate-800 border border-slate-600 p-2 rounded-full hover:bg-slate-700 transition-colors z-30"
            title="Toggle Scratchpad"
          >
            ✏️
          </button>
          <p className="text-lg md:text-xl font-bold text-white leading-relaxed">{question.q}</p>
        </div>
      </div>

      {/* Scratchpad Overlay */}
      <AnimatePresence>
        {showScratchpad && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute inset-x-4 bottom-32 top-32 bg-slate-950/90 backdrop-blur-xl border-2 border-pink-500/50 rounded-2xl z-40 flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="flex justify-between items-center p-2 bg-slate-900 border-b border-slate-800">
              <span className="text-xs font-bold text-pink-400 uppercase tracking-widest px-2">Scratchpad</span>
              <div className="flex gap-2">
                <button onClick={clearScratchpad} className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded text-white">Clear</button>
                <button onClick={() => setShowScratchpad(false)} className="text-xs bg-red-900/50 hover:bg-red-800/50 px-3 py-1 rounded text-red-400">Close</button>
              </div>
            </div>
            <canvas 
              ref={canvasRef}
              width={800}
              height={600}
              onMouseDown={startDraw}
              onMouseUp={endDraw}
              onMouseOut={endDraw}
              onMouseMove={draw}
              onTouchStart={startDraw}
              onTouchEnd={endDraw}
              onTouchMove={draw}
              className="flex-1 w-full h-full cursor-crosshair touch-none"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Abilities Bar */}
      <div className="flex justify-center gap-3 mb-6 shrink-0 z-20 flex-wrap px-2">
        {player.abilities.map((abiId: string) => {
          const abi = ABILITIES.find(a => a.id === abiId);
          if (!abi) return null;
          const canCast = player.mp >= abi.cost;
          
          return (
            <motion.button 
              key={abi.id}
              whileHover={canCast ? { scale: 1.05 } : {}}
              whileTap={canCast ? { scale: 0.95 } : {}}
              onClick={() => onCastAbility(abi.id)} 
              disabled={!canCast}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-sm transition-all shadow-lg
                ${canCast 
                  ? 'bg-slate-800 border-slate-600 text-white hover:border-pink-500 hover:bg-slate-700' 
                  : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'}`}
            >
              <span>{abi.icon}</span>
              <span>{abi.name}</span>
              <span className="text-xs font-mono bg-black/50 px-2 py-0.5 rounded text-blue-400">{abi.cost} MP</span>
            </motion.button>
          );
        })}
      </div>

      {/* Answers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0 pb-4 z-20 px-4">
        {question.opts.map((opt, i) => {
          if (removedOpts.includes(i)) {
            return <div key={i} className="bg-slate-950 border-2 border-slate-900 p-4 rounded-xl opacity-10"></div>;
          }
          return (
            <motion.button 
              key={i} 
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onOptionClick(opt, i)}
              className="bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 hover:border-pink-500 p-5 rounded-xl font-mono text-sm transition-colors shadow-lg group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="text-white font-bold block relative z-10">{opt.text}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
