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
  const [hitAnim, setHitAnim] = useState<'none' | 'slash' | 'smash' | 'miss' | 'parry' | 'cast' | 'enemy-attack'>('none');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const [sparks, setSparks] = useState<{id: number, x: number, y: number, vx: number, text: string, color: string}[]>([]);
  const [tauntMsg, setTauntMsg] = useState<string | null>(null);
  const sparkIdRef = useRef(0);

  useEffect(() => {
    startTimeRef.current = Date.now();
    setTimeLeft(enrageTime);
  }, [question, enrageTime]);

  useEffect(() => {
    if (modal !== 'none') return;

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

  // Taunt interval
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.6 && !modal) {
        const msgs = (boss as any).taunts || ["Pathetic logic!", "Your p-value is too high!", "Null hypothesis confirmed!"];
        setTauntMsg(msgs[Math.floor(Math.random() * msgs.length)]);
        setTimeout(() => setTauntMsg(null), 2500);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [boss, modal]);

  // Scratchpad logic
  useEffect(() => {
    if (showScratchpad && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#6366f1'; // indigo-500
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

  const onOptionClick = (opt: any, idx: number, e: React.MouseEvent) => {
    const timeTaken = (Date.now() - startTimeRef.current) / 1000;
    
    // Spawn spark
    const id = sparkIdRef.current++;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top;
    
    if (opt.right) {
      const isParry = timeTaken <= 2.0;
      setHitAnim(isParry ? 'parry' : 'slash');
      setSparks(s => [...s, { id, x, y, vx: (Math.random() - 0.5) * 100, text: `-${opt.dmg || 50}`, color: isParry ? 'text-yellow-500 font-black' : 'text-slate-800' }]);
    } else {
      setHitAnim('enemy-attack');
      setSparks(s => [...s, { id, x, y, vx: (Math.random() - 0.5) * 100, text: "MISS", color: 'text-red-500 font-black' }]);
    }
    setTimeout(() => setHitAnim('none'), 500);
    setTimeout(() => setSparks(s => s.filter(spark => spark.id !== id)), 1000);

    handleStrike(opt, idx, timeTaken);
  };

  const onCastAbility = (abiId: string) => {
    setHitAnim('cast');
    setTimeout(() => setHitAnim('none'), 800);
    castAbility(abiId);
  };

  const getEnemyAnim = () => {
    if (hitAnim === 'slash') return { x: [-30, 30, -15, 15, 0], rotate: [-15, 15, -5, 5, 0], filter: ['brightness(1)', 'brightness(2)', 'brightness(1)'] };
    if (hitAnim === 'smash') return { y: [0, 30, -15, 0], scale: [1, 0.7, 1.2, 1] };
    if (hitAnim === 'parry') return { scale: [1, 1.5, 0.8, 1], rotate: [0, 360], filter: ['brightness(1)', 'brightness(4)', 'brightness(1)'] };
    if (hitAnim === 'cast') return { filter: ['brightness(1)', 'hue-rotate(180deg) brightness(1.5)', 'brightness(1)'], scale: [1, 0.9, 1.1, 1] };
    if (hitAnim === 'enemy-attack') return { x: [0, -200, 0], scale: [1, 1.5, 1], transition: { duration: 0.4 } };
    return { y: [0, -10, 0], scale: timeLeft < 3 ? [1, 1.1, 1] : 1 };
  };

  return (
    <div className="flex flex-col h-full relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-200 shadow-inner">
      
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-5 pointer-events-none select-none overflow-hidden">
        <div className="absolute -top-20 -left-20 text-[20rem] font-black rotate-12">Σ</div>
        <div className="absolute -bottom-20 -right-20 text-[20rem] font-black -rotate-12 text-indigo-900">∫</div>
      </div>

      {/* Combo Counter */}
      <AnimatePresence>
        {combo > 1 && (
          <motion.div 
            initial={{ scale: 0, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
          >
            <div className="text-5xl font-black text-indigo-600 drop-shadow-sm italic uppercase tracking-tighter">
              {combo}x STREAK
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern HUD */}
      <div className="glass-panel p-4 rounded-2xl flex items-center justify-between shadow-lg shrink-0 z-20 m-4 border border-white/50">
        <div className="flex flex-col">
          <h3 className="font-black text-slate-800 uppercase tracking-tight text-xl">{boss.name}</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Level {bossIdx + 1}</span>
            <span className="text-[10px] text-slate-400 font-mono">{Math.ceil(enemyHp)} HP REMAINING</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex gap-1">
            <button onClick={() => setModal('inventory')} className="w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-white rounded-full shadow-sm transition-colors text-xl" title="Inventory">🎒</button>
            <button onClick={() => setModal('shop')} className="w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-white rounded-full shadow-sm transition-colors text-xl" title="Shop">🛒</button>
            <button onClick={() => setModal('pause')} className="w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-white rounded-full shadow-sm transition-colors text-xl" title="Pause">⏸️</button>
          </div>
          <div className="w-48">
            <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden border border-white/50 relative shadow-inner">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-500 to-orange-400" 
                initial={{ width: '100%' }}
                animate={{ width: `${Math.max(0, (enemyHp/maxEnemyHp)*100)}%` }}
                transition={{ type: 'spring', bounce: 0.2 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Enrage Timer Bar */}
      <div className="mt-0 px-8 shrink-0 z-20">
        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            className={`h-full transition-all duration-100 ${timeLeft < 3 ? 'bg-red-500' : 'bg-indigo-400'}`}
            initial={{ width: '100%' }}
            animate={{ width: `${(timeLeft / enrageTime) * 100}%` }}
          />
        </div>
      </div>

      {/* Arena */}
      <div className="flex-1 flex flex-col relative z-10 p-8">
        
        {/* Enemy Area (Top Right) */}
        <div className="absolute top-10 right-10 md:right-32 flex flex-col items-center">
           {/* Taunt Bubble */}
           <AnimatePresence>
             {tauntMsg && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute -top-16 bg-white text-slate-800 text-sm font-bold px-4 py-2 rounded-2xl rounded-br-sm shadow-xl whitespace-nowrap z-30 border border-slate-100"
                >
                  {tauntMsg}
                  <div className="absolute -bottom-2 right-4 w-4 h-4 bg-white rotate-45 border-r border-b border-slate-100" />
                </motion.div>
             )}
           </AnimatePresence>

           <motion.div 
            layoutId={`enemy-icon-${boss.id}`}
            animate={getEnemyAnim()}
            transition={hitAnim === 'none' 
              ? { y: { repeat: Infinity, duration: 2, ease: "easeInOut" } }
              : { duration: 0.3 }
            }
            className="text-9xl relative z-20 drop-shadow-2xl"
          >
            {boss.icon}
            
            <AnimatePresence>
              {hitAnim === 'slash' && (
                <motion.div initial={{ opacity: 1, scale: 0.5, rotate: -45 }} animate={{ opacity: 0, scale: 2 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-white/40 rounded-full blur-md" />
              )}
              {hitAnim === 'parry' && (
                <motion.div initial={{ opacity: 1, scale: 0 }} animate={{ opacity: 0, scale: 4 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-yellow-400/30 rounded-full blur-xl mix-blend-screen" />
              )}
            </AnimatePresence>
          </motion.div>
          <div className="battle-platform" />
        </div>

        {/* Player Dialog Area (Bottom Left) */}
        <div className="absolute bottom-8 left-4 right-4 md:left-8 md:right-auto md:w-2/3">
          <div className="glass-panel-dark p-6 rounded-3xl shadow-2xl relative border border-white/10">
            <button 
              onClick={() => setShowScratchpad(!showScratchpad)}
              className="absolute -top-4 -right-4 w-10 h-10 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-500 transition-colors z-30"
              title="Toggle Scratchpad"
            >
              ✏️
            </button>

            {/* Abilities Bar Integration */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
              {player.abilities.map((abiId: string) => {
                const abi = ABILITIES.find(a => a.id === abiId);
                if (!abi) return null;
                const canCast = player.mp >= abi.cost;
                return (
                  <motion.button 
                    key={abi.id}
                    whileHover={canCast ? { y: -2 } : {}}
                    whileTap={canCast ? { scale: 0.95 } : {}}
                    onClick={() => onCastAbility(abi.id)} 
                    disabled={!canCast}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border-2 font-bold text-xs transition-all whitespace-nowrap
                      ${canCast 
                        ? 'bg-white/10 border-indigo-400/50 text-white hover:bg-white/20 hover:border-indigo-400' 
                        : 'bg-black/20 border-white/5 text-slate-500 cursor-not-allowed'}`}
                  >
                    <span>{abi.icon}</span>
                    <span>{abi.name}</span>
                    <span className="opacity-60 text-[10px]">{abi.cost}MP</span>
                  </motion.button>
                );
              })}
            </div>

            <p className="text-lg md:text-xl font-medium text-white leading-relaxed mb-6 drop-shadow-sm">
              {question.q}
            </p>
            
            {/* Answers - Two Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {question.opts.map((opt, i) => {
                if (removedOpts.includes(i)) {
                  return <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-2xl h-14"></div>;
                }
                return (
                  <motion.button 
                    key={i} 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => onOptionClick(opt, i, e)}
                    className="bg-white hover:bg-indigo-50 text-slate-800 border-2 border-transparent hover:border-indigo-300 p-4 rounded-2xl font-semibold text-sm transition-all shadow-md text-left relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative z-10">{opt.text}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Scratchpad Overlay */}
      <AnimatePresence>
        {showScratchpad && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-x-8 bottom-32 top-32 glass-panel rounded-3xl z-40 flex flex-col overflow-hidden shadow-2xl border-2 border-indigo-500/20"
          >
            <div className="flex justify-between items-center p-3 bg-white/50 border-b border-slate-200">
              <span className="text-xs font-black text-indigo-600 uppercase tracking-widest px-2">Scratchpad</span>
              <div className="flex gap-2">
                <button onClick={clearScratchpad} className="text-xs bg-slate-100 hover:bg-slate-200 px-4 py-1.5 rounded-full text-slate-700 font-bold transition-colors">Clear</button>
                <button onClick={() => setShowScratchpad(false)} className="text-xs bg-red-50 hover:bg-red-100 px-4 py-1.5 rounded-full text-red-600 font-bold transition-colors">Close</button>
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
              className="flex-1 w-full h-full cursor-crosshair touch-none bg-indigo-50/10"
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Floating Damage Numbers / Sparks */}
      <AnimatePresence>
        {sparks.map(spark => (
          <motion.div
             key={spark.id}
             initial={{ opacity: 1, x: spark.x, y: spark.y, scale: 0.5, rotate: (Math.random() - 0.5) * 40 }}
             animate={{ 
               opacity: 0, 
               x: spark.x + spark.vx, 
               y: spark.y - 150, 
               scale: 1.5,
               rotate: (Math.random() - 0.5) * 80
             }}
             transition={{ duration: 1, ease: "easeOut" }}
             className={`fixed pointer-events-none z-50 text-3xl drop-shadow-md font-black ${spark.color}`}
          >
            {spark.text}
          </motion.div>
        ))}
      </AnimatePresence>

    </div>
  );
};
