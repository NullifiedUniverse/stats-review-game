import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ENEMIES, ABILITIES, FAMILIARS } from '../data/content';
import { Question } from '../lib/mathGen';

type BattleProps = {
  bossIdx: number;
  enemyHp: number;
  maxEnemyHp: number;
  player: any;
  setPlayer: (cb: (p: any) => any) => void;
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
  setPlayer,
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
  const [isShattering, setIsShattering] = useState(false);
  const [isPhaseTwo, setIsPhaseTwo] = useState(false);

  useEffect(() => {
    if (enemyHp <= maxEnemyHp / 2 && enemyHp > 0 && !isPhaseTwo) {
      setIsPhaseTwo(true);
    }
  }, [enemyHp, maxEnemyHp, isPhaseTwo]);

  useEffect(() => {
    if (enemyHp <= 0 && !isShattering) {
      setIsShattering(true);
    }
  }, [enemyHp, isShattering]);

  useEffect(() => {
    startTimeRef.current = Date.now();
    setTimeLeft(enrageTime);
  }, [question, enrageTime]);

  useEffect(() => {
    if (modal !== 'none' || player.settings?.tutorMode) return; // Pause timer when modal is open or tutor mode is on

    const drainRate = player.stance === 'Defensive' ? 0.05 : 0.1;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= drainRate) {
          clearInterval(timer);
          return 0;
        }
        return prev - drainRate;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [question, enrageTime, modal, player.stance]);

  useEffect(() => {
    if (modal !== 'none' || enemyHp <= 0) return;

    const interval = setInterval(() => {
      // Familiar Passives
      if (player.familiars && player.familiars.includes('spirit_x')) {
        if (Math.random() > 0.7) {
          // Note: BattleView doesn't have showToast, I'll need to pass it or just skip toast
          // Wait, handleStrike is passed from App.tsx which has showToast.
          handleStrike({ right: true, dmg: 20 }, -1, 0); 
        }
      }
      if (player.familiars && player.familiars.includes('spirit_y')) {
        setPlayer(p => ({ ...p, hp: Math.min(p.maxHp, p.hp + 2) }));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [player.familiars, modal, enemyHp, handleStrike, setPlayer]);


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
    <div className="flex flex-col h-full w-full relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-200 shadow-inner">
      
      {/* Dynamic Weather Overlay */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {boss.element === 'Water' && (
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')] animate-[slide_2s_linear_infinite]" />
        )}
        {boss.element === 'Fire' && (
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_120%,#f97316,transparent_50%)] animate-pulse" />
        )}
        {boss.element === 'Earth' && (
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/dust.png')] opacity-30" />
        )}
      </div>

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

      {/* Modern HUD (Top) */}
      <div className="glass-panel p-3 md:p-4 rounded-2xl flex items-center justify-between shadow-sm shrink-0 z-20 m-2 md:m-4 border border-white/80">
        <div className="flex flex-col">
          <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg md:text-xl">{boss.name}</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Level {bossIdx + 1}</span>
            <span className="text-[10px] text-slate-500 font-mono">{Math.ceil(enemyHp)} HP REMAINING</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex gap-1">
            <button onClick={() => setModal('inventory')} className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-white rounded-full shadow-sm transition-colors" title="Inventory">🎒</button>
            <button onClick={() => setModal('shop')} className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-white rounded-full shadow-sm transition-colors" title="Shop">🛒</button>
          </div>
          <button onClick={() => setModal('pause')} className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-white rounded-full shadow-sm transition-colors" title="Pause">⏸️</button>
          
          <div className="w-24 md:w-48 hidden sm:block">
            <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden border border-slate-300 relative shadow-inner">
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
      <div className="px-4 md:px-8 shrink-0 z-20">
        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            className={`h-full transition-all duration-100 ${timeLeft < 3 ? 'bg-red-500' : 'bg-indigo-400'}`}
            initial={{ width: '100%' }}
            animate={{ width: `${(timeLeft / enrageTime) * 100}%` }}
          />
        </div>
      </div>

      {/* Arena (Middle Flex Space) */}
      <div className="flex-1 flex flex-col md:flex-row items-center justify-center relative z-10 p-4 md:p-8 min-h-[300px]">
        
        {/* Enemy Area */}
        <div className="flex flex-col items-center justify-center w-full md:w-1/2 relative mt-4 md:mt-0">
           {/* Taunt Bubble */}
           <AnimatePresence>
             {tauntMsg && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute -top-12 md:-top-16 bg-white text-slate-800 text-xs md:text-sm font-bold px-3 py-2 md:px-4 md:py-2 rounded-2xl rounded-br-sm shadow-lg whitespace-nowrap z-30 border border-slate-100"
                >
                  {tauntMsg}
                  <div className="absolute -bottom-1.5 right-4 w-3 h-3 bg-white rotate-45 border-r border-b border-slate-100" />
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
            className="text-7xl md:text-9xl relative z-20 drop-shadow-xl"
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
          <div className="battle-platform mt-4 md:mt-8" style={{ position: 'relative', bottom: 'auto' }} />
        </div>

        {/* Player Dialog Area (Bottom/Right Flex) */}
        <div className="w-full md:w-1/2 flex flex-col justify-end h-full z-30 mt-4 md:mt-0 relative">
          
          {/* Familiars Overlay */}
          <div className="absolute -top-12 left-0 flex gap-4">
            {player.familiars?.map((id: string) => {
              const fam = FAMILIARS.find(f => f.id === id);
              return (
                <motion.div 
                  key={id}
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="text-3xl drop-shadow-md cursor-help"
                  title={fam?.name}
                >
                  {fam?.icon}
                </motion.div>
              );
            })}
          </div>

          <div className="glass-panel-dark p-4 md:p-6 rounded-3xl shadow-xl relative border border-white/20 w-full max-w-lg mx-auto">
            <button 
              onClick={() => setShowScratchpad(!showScratchpad)}
              className="absolute -top-4 -right-4 w-10 h-10 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-50 transition-colors z-30"
              title="Toggle Scratchpad"
            >
              ✏️
            </button>

            {/* Stance & Limit Break Row */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex bg-black/20 rounded-full p-1 border border-white/5">
                <button 
                  onClick={() => setPlayer(p => ({...p, stance: 'Aggressive'}))}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${player.stance === 'Aggressive' ? 'bg-red-500 text-white shadow-md scale-105' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  ⚔️ Attack
                </button>
                <button 
                  onClick={() => setPlayer(p => ({...p, stance: 'Defensive'}))}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${player.stance === 'Defensive' ? 'bg-blue-500 text-white shadow-md scale-105' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  🛡️ Defend
                </button>
              </div>

              <div className="flex flex-col items-end w-32">
                <span className="text-[10px] text-orange-300 font-black uppercase tracking-widest mb-1">Limit Break</span>
                <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-orange-500 to-yellow-300 shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                    animate={{ width: `${player.limitBreak}%` }}
                  />
                </div>
              </div>
            </div>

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

            <p className="text-base md:text-lg font-medium text-white leading-relaxed mb-6 drop-shadow-sm italic text-balance">
              "{question.q}"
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
                    className="bg-white hover:bg-indigo-50 text-slate-800 border-2 border-transparent hover:border-indigo-300 p-4 rounded-2xl font-semibold text-xs md:text-sm transition-all shadow-md text-left relative overflow-hidden group"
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
            className="absolute inset-x-4 md:inset-x-8 bottom-32 top-32 glass-panel rounded-3xl z-40 flex flex-col overflow-hidden shadow-2xl border-2 border-indigo-500/20"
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
             className={`fixed pointer-events-none z-50 text-2xl md:text-3xl drop-shadow-md font-black ${spark.color}`}
          >
            {spark.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Screen Shatter Defeat Effect */}
      <AnimatePresence>
        {isShattering && (
          <motion.div className="absolute inset-0 z-[100] pointer-events-none flex items-center justify-center overflow-hidden">
            {/* Top Left Shard */}
            <motion.div 
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: -500, y: -500, rotate: -45, opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute top-0 left-0 w-1/2 h-1/2 bg-white/20 backdrop-blur-md border-r border-b border-white/50"
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%, 0 100%)' }}
            />
            {/* Top Right Shard */}
            <motion.div 
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: 500, y: -500, rotate: 45, opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute top-0 right-0 w-1/2 h-1/2 bg-white/20 backdrop-blur-md border-l border-b border-white/50"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 20% 100%)' }}
            />
            {/* Bottom Left Shard */}
            <motion.div 
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: -500, y: 500, rotate: -30, opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-white/20 backdrop-blur-md border-r border-t border-white/50"
              style={{ clipPath: 'polygon(0 0, 80% 0, 100% 100%, 0 100%)' }}
            />
            {/* Bottom Right Shard */}
            <motion.div 
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: 500, y: 500, rotate: 30, opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-white/20 backdrop-blur-md border-l border-t border-white/50"
              style={{ clipPath: 'polygon(40% 0, 100% 0, 100% 100%, 0 100%)' }}
            />
            
            <motion.div 
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 0, scale: 3 }}
              transition={{ duration: 1 }}
              className="absolute inset-0 bg-white"
            />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
