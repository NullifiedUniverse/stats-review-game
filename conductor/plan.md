# Scholar's Ascension: Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix layout/visual bugs preventing UI elements from rendering correctly, and implement the first major batch of the 25 requested features: Elemental Affinities, Defensive Stances, Phase Shifts, Limit Breaks, and Cinematic Screen Shatter.

**Architecture:** 
- Fix `App.tsx` and `BattleView.tsx` by replacing absolute positioning with robust flex/grid layouts.
- Expand `PlayerState` to include `limitBreak` and `stance`.
- Expand `Question` and `Enemy` interfaces to include `element` (e.g., 'Fire', 'Water', 'Earth').
- Add framer-motion `AnimatePresence` for the Screen Shatter defeat effect.

**Tech Stack:** React, Tailwind CSS v4, Framer Motion.

---

### Task 1: Fix Visual & Layout Bugs

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/BattleView.tsx`

- [ ] **Step 1: Fix App.tsx HUD Layout**

Update the header in `App.tsx` to remove `absolute top-4` which causes clipping. Use a relative flex container at the top of the screen.

```tsx
        {/* HUD */}
        {view !== 'battle' && view !== 'abyss_battle' && view !== 'raid_battle' && (
          <header className="relative z-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-4 md:p-6 shrink-0">
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="glass-panel p-3 md:p-4 rounded-2xl shadow-md w-full md:w-auto text-center md:text-left"
            >
              <h1 className="text-2xl md:text-3xl font-black italic text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600 uppercase tracking-tighter drop-shadow-sm">
                Stat Slayer <span className="text-[10px] md:text-xs text-slate-500 not-italic tracking-normal align-top">v3.1</span>
              </h1>
            </motion.div>
            
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="glass-panel px-4 py-3 rounded-2xl shadow-md flex flex-wrap justify-center md:justify-end items-center gap-4 w-full md:w-auto"
            >
              {/* HP Bar */}
              <div className="flex flex-col gap-1 w-24 md:w-32">
                <div className="flex justify-between text-[10px] font-black text-emerald-700 uppercase tracking-widest">
                  <span>HP</span>
                  <span>{player.hp}/{player.maxHp}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400" 
                    initial={{ width: '100%' }}
                    animate={{ width: `${(player.hp/player.maxHp)*100}%` }}
                    transition={{ type: 'spring', bounce: 0.2 }}
                  />
                </div>
              </div>
              {/* MP Bar */}
              <div className="flex flex-col gap-1 w-24 md:w-32">
                <div className="flex justify-between text-[10px] font-black text-indigo-700 uppercase tracking-widest">
                  <span>MP</span>
                  <span>{player.mp}/{player.maxMp}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400" 
                    initial={{ width: '100%' }}
                    animate={{ width: `${(player.mp/player.maxMp)*100}%` }}
                    transition={{ type: 'spring', bounce: 0.2 }}
                  />
                </div>
              </div>
              {/* Gold */}
              <motion.div 
                key={player.gold}
                initial={{ scale: 1.2, color: '#ca8a04' }}
                animate={{ scale: 1, color: '#a16207' }}
                className="bg-yellow-100 px-3 py-1.5 rounded-xl border border-yellow-300 text-yellow-700 font-black flex items-center gap-1.5"
              >
                <span>💰</span>
                <span>{player.gold}</span>
              </motion.div>
            </motion.div>
          </header>
        )}
```

Remove `pt-24` from the `<main>` tag to prevent huge gaps now that the header isn't absolute.
```tsx
        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gradient-to-br from-slate-100 via-white to-slate-200 relative">
```

- [ ] **Step 2: Fix BattleView Layout & Responsiveness**

Refactor `BattleView.tsx` to use a robust flex column layout that guarantees visibility of the enemy and the dialogue box, avoiding overlapping.

```tsx
  return (
    <div className="flex flex-col h-full w-full relative rounded-2xl overflow-hidden bg-gradient-to-b from-slate-50 to-slate-200 shadow-inner">
      {/* ... Background Decor ... */}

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
            transition={hitAnim === 'none' ? { y: { repeat: Infinity, duration: 2, ease: "easeInOut" } } : { duration: 0.3 }}
            className="text-7xl md:text-9xl relative z-20 drop-shadow-xl"
          >
            {boss.icon}
          </motion.div>
          <div className="battle-platform mt-4 md:mt-8" style={{ position: 'relative', bottom: 'auto' }} />
        </div>

        {/* Player Dialog Area (Bottom/Right Flex) */}
        <div className="w-full md:w-1/2 flex flex-col justify-end h-full z-30 mt-4 md:mt-0">
          <div className="glass-panel-dark p-4 md:p-6 rounded-3xl shadow-xl relative border border-white/20 w-full max-w-lg mx-auto">
            {/* ... Abilities & Questions ... */}
```

### Task 2: Combat Enhancements (Elemental Affinities & Defensive Stance)

**Files:**
- Modify: `src/data/content.ts`
- Modify: `src/components/BattleView.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add Elements to Content**
Update `content.ts` `ENEMIES` to include `element` (e.g., 'Fire', 'Water', 'Earth').
Add element icons to `ENEMIES` (e.g., 🔥, 💧, 🌿).

```typescript
export const ENEMIES = [
  {
    id: 1, name: "Sigma Slime", hp: 100, icon: "💧", chap: "6.1", element: 'Water', elementIcon: '💧',
    lore: "A gelatinous blob that claims to know the exact population variance.",
    theme: "from-blue-100 to-slate-100",
    taunts: ["I know the true σ!", "Your sample size is too small to hurt me!"],
    drops: [{ id: "slime_residue", name: "Slime Residue", chance: 0.8, icon: "🦠" }]
  },
  // Add elements (Earth, Fire, Water) randomly to other enemies
```

- [ ] **Step 2: Add Stance and Limit Break to PlayerState**

In `App.tsx` `defaultPlayer`:
```typescript
  const defaultPlayer = { 
    hp: 100, maxHp: 100, 
    mp: 50, maxMp: 50, 
    gold: 0, 
    skillPoints: 0,
    stance: 'Aggressive' as 'Aggressive' | 'Defensive',
    limitBreak: 0, // 0 to 100
    abilities: ['heal'],
    // ...
```

- [ ] **Step 3: Render Stance Toggle & Limit Break Bar**

In `BattleView.tsx`, inside the Player Dialog Area, add the Stance Toggle and Limit Break UI.

```tsx
            {/* Stance & Limit Break Row */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex bg-black/20 rounded-full p-1 border border-white/5">
                <button 
                  onClick={() => setPlayer(p => ({...p, stance: 'Aggressive'}))}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${player.stance === 'Aggressive' ? 'bg-red-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  ⚔️ Aggressive
                </button>
                <button 
                  onClick={() => setPlayer(p => ({...p, stance: 'Defensive'}))}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${player.stance === 'Defensive' ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  🛡️ Defensive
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
```
*(Ensure `setPlayer` is passed to `BattleView` props in App.tsx).*

- [ ] **Step 4: Update Damage Logic (Stance & Limit)**

In `App.tsx` `handleStrike`:
```typescript
    if (opt.right) {
      const isParry = timeTaken <= 2.0;
      let multiplier = 1 + (combo * 0.1);
      
      // Stance Modifier
      if (player.stance === 'Defensive') {
        multiplier *= 0.5; // Half damage
      }
      
      // Limit Break Check
      const isLimitBreak = player.limitBreak >= 100;
      if (isLimitBreak) {
        multiplier *= 2.5; // Massive damage
      }

      let baseDmg = opt.dmg || 50;
      // ... passives ...
      
      const finalDmg = Math.floor(baseDmg * multiplier * (isParry ? 1.5 : 1));

      // Build Limit Break
      savePlayerState(p => ({ ...p, limitBreak: isLimitBreak ? 0 : Math.min(100, p.limitBreak + 25) }));
      
      // ...
```

In `App.tsx` `useEffect` for the enrage timer (passed down or handled in BattleView):
Update `BattleView` timer logic to drain half as fast if Defensive:
```tsx
  useEffect(() => {
    if (modal !== 'none') return;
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
```

### Task 3: Cinematic Screen Shatter Defeats

**Files:**
- Modify: `src/components/BattleView.tsx`

- [ ] **Step 1: Add Shatter State**
Add `const [isShattering, setIsShattering] = useState(false);` in `BattleView`.

- [ ] **Step 2: Trigger Shatter on Boss Kill**
In `BattleView` `useEffect`, watch `enemyHp`. If `enemyHp <= 0`, set `isShattering(true)`.

- [ ] **Step 3: Render Shatter Overlay**
At the bottom of `BattleView` return, add an `AnimatePresence` that renders 4-6 large polygonal "glass shards" that fly off-screen when `isShattering` is true.

```tsx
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
```
