/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { ToastContainer, Toast } from './components/ToastContainer';
import { MenuView } from './components/MenuView';
import { GrimoireView } from './components/GrimoireView';
import { ShopView } from './components/ShopView';
import { BattleView } from './components/BattleView';
import { DeathView } from './components/DeathView';
import { InventoryView } from './components/InventoryView';
import { ForgeView } from './components/ForgeView';
import { AchievementsView } from './components/AchievementsView';
import { TalentTreeView } from './components/TalentTreeView';
import { SettingsView } from './components/SettingsView';
import { AbyssView } from './components/AbyssView';
import { AbyssBattleView } from './components/AbyssBattleView';
import { RaidView } from './components/RaidView';
import { RaidBattleView } from './components/RaidBattleView';
import { DungeonView } from './components/DungeonView';
import { AcademyView } from './components/AcademyView';
import { ENEMIES, ABILITIES, RECIPES, ITEMS, TALENTS, ACHIEVEMENTS, WEAPONS, FAMILIARS } from './data/content';
import { generateQuestion, Question } from './lib/mathGen';
import { playSound, vibrate } from './lib/audio';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp, collection } from 'firebase/firestore';

export default function App() {
  const [view, setView] = useState<'menu' | 'grimoire' | 'shop' | 'battle' | 'dead' | 'inventory' | 'forge' | 'achievements' | 'talents' | 'settings' | 'abyss' | 'abyss_battle' | 'raid' | 'raid_battle' | 'academy'>('menu'); 
  const [modal, setModal] = useState<'none' | 'inventory' | 'shop' | 'pause'>('none');
  const [currentRaidId, setCurrentRaidId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const defaultPlayer = { 
    hp: 100, maxHp: 100, 
    mp: 50, maxMp: 50, 
    gold: 0, 
    skillPoints: 0,
    stance: 'Aggressive' as 'Aggressive' | 'Defensive',
    limitBreak: 0, 
    equipment: { weapon: null as string | null },
    familiars: [] as string[],
    abilities: ['heal'],
    inventory: [] as string[],
    materials: {} as Record<string, number>,
    passives: [] as string[],
    talents: [] as string[],
    achievements: [] as string[],
    dungeon: {
      active: false,
      floor: 0,
      nodes: [] as any[],
      currentNode: 0
    },
    academy: {
      studyHall: 0,
      cafeteria: 0,
      library: 0
    },
    stats: {
      bossesDefeated: 0,
      perfectParries: 0,
      highestCombo: 0,
      goldEarned: 0,
      winStreak: 0,
      prestigeLevel: 0
    },
    lastOnline: Date.now(),
    settings: {
      tutorMode: false
    }
  };

  const [player, setPlayer] = useState(defaultPlayer);
  
  const [bossIdx, setBossIdx] = useState(0);
  const [enemyHp, setEnemyHp] = useState(0);
  const [currentQ, setCurrentQ] = useState<Question | null>(null);
  const [removedOpts, setRemovedOpts] = useState<number[]>([]);
  const [combo, setCombo] = useState(0);
  const [lastExplanation, setLastExplanation] = useState("");
  
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [shake, setShake] = useState(false);
  const [flash, setFlash] = useState("");
  const [dropAnim, setDropAnim] = useState<{id: string, icon: string, x: number, y: number} | null>(null);

  enum OperationType {
    CREATE = 'create',
    UPDATE = 'update',
    DELETE = 'delete',
    LIST = 'list',
    GET = 'get',
    WRITE = 'write',
  }

  interface FirestoreErrorInfo {
    error: string;
    operationType: OperationType;
    path: string | null;
    authInfo: any;
  }

  const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
        isAnonymous: auth.currentUser?.isAnonymous,
        tenantId: auth.currentUser?.tenantId,
      },
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserId(user ? user.uid : null);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthReady || !userId) return;

    const userRef = doc(db, 'users', userId);
    
    // Test connection first
    getDoc(userRef).catch(error => {
      if(error instanceof Error && error.message.includes('the client is offline')) {
        console.error("Please check your Firebase configuration. ");
      }
    });

    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.playerState) {
          const loadedPlayer = { ...data.playerState };
          const now = Date.now();
          const last = loadedPlayer.lastOnline || now;
          const diffMin = Math.floor((now - last) / (1000 * 60));
          
          // Only trigger if away for more than 5 mins
          if (diffMin >= 5) {
            const rate = 1 + (loadedPlayer.academy?.studyHall || 0) * 2;
            const goldEarned = Math.min(1000, diffMin * rate);
            if (goldEarned > 0) {
              loadedPlayer.gold += goldEarned;
              loadedPlayer.lastOnline = now;
              setPlayer(loadedPlayer);
              showToast(`Offline Study Complete: Earned ${goldEarned}G!`, 'success');
              // We don't savePlayerState here to avoid loop, 
              // but we updated the local state which will be saved on next action
              // or we can use a ref to only do this once.
            } else {
              setPlayer(loadedPlayer);
            }
          } else {
            setPlayer(loadedPlayer);
          }
        }
      } else {
        // Create initial document
        setDoc(userRef, {
          uid: userId,
          displayName: auth.currentUser?.displayName || 'Unknown Slayer',
          email: auth.currentUser?.email || '',
          playerState: defaultPlayer,
          updatedAt: serverTimestamp()
        }).catch(err => handleFirestoreError(err, OperationType.CREATE, `users/${userId}`));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${userId}`);
    });

    return () => unsubscribe();
  }, [userId, isAuthReady]);

  const savePlayerState = async (newStateOrCb: typeof player | ((prev: typeof player) => typeof player)) => {
    let newState: typeof player;
    setPlayer(prev => {
      newState = typeof newStateOrCb === 'function' ? newStateOrCb(prev) : newStateOrCb;
      return newState;
    });
    
    if (!userId) return;
    
    // Use a small timeout to let the state update before saving, or just save the computed newState
    setTimeout(async () => {
      setIsSaving(true);
      try {
        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
          uid: userId,
          playerState: newState,
          updatedAt: serverTimestamp()
        }, { merge: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
      } finally {
        setIsSaving(false);
      }
    }, 0);
  };

  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
      showToast("Login failed", "error");
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setPlayer(defaultPlayer);
      setView('menu');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const showToast = useCallback((msg: string, type: Toast['type'] = 'info') => {
    const id = Date.now() + '-' + Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const doEffect = useCallback((color: string, doShake: boolean) => {
    setFlash(color);
    if (doShake) setShake(true);
    setTimeout(() => {
      setFlash("");
      setShake(false);
    }, 300);
  }, []);

  const generateDungeon = (floor: number) => {
    const nodeTypes: any[] = ['battle', 'battle', 'treasure', 'battle', 'event', 'boss'];
    const nodes = nodeTypes.map((type, i) => {
      if (type === 'battle') return { id: i, type, label: 'Field Research', icon: '📖', description: 'Face a standard research subject. Try not to cry.' };
      if (type === 'treasure') return { id: i, type, label: 'Data Mine', icon: '💎', description: 'Uncover rare statistical artifacts. Probably just old pencils.' };
      if (type === 'event') return { id: i, type, label: 'Peer Review', icon: '🎓', description: 'A challenging encounter with elite logic. They will judge you.' };
      if (type === 'boss') return { id: i, type, label: 'Final Defense', icon: '🏫', description: 'The ultimate academic challenge. Your GPA is on the line.' };
      return { id: i, type: 'battle', label: 'Research', icon: '📖', description: 'Study hard!' };
    });
    return nodes;
  };

  const startDungeon = () => {
    const floor = (player.stats?.bossesDefeated || 0) + 1;
    const nodes = generateDungeon(floor);
    savePlayerState(p => ({
      ...p,
      dungeon: { active: true, floor, nodes, currentNode: 0 }
    }));
    setView('menu'); // View logic will handle showing DungeonView if active
  };

  const startDungeonNode = (node: any) => {
    if (node.type === 'battle' || node.type === 'event' || node.type === 'boss') {
      const idx = node.type === 'boss' ? Math.min(ENEMIES.length - 1, player.dungeon.floor % ENEMIES.length) : Math.floor(Math.random() * ENEMIES.length);
      startFight(idx);
    } else if (node.type === 'treasure') {
      const reward = 100 + (player.dungeon.floor * 20);
      savePlayerState(p => ({ ...p, gold: p.gold + reward, dungeon: { ...p.dungeon, currentNode: p.dungeon.currentNode + 1 } }));
      showToast(`Found ${reward}G in the Data Mine!`, 'success');
    }
  };

  const startFight = (idx: number) => {
    const winStreak = player.stats?.winStreak || 0;
    const difficultyMultiplier = 1 + (winStreak * 0.05);
    const scaledHp = Math.floor(ENEMIES[idx].hp * difficultyMultiplier);

    setBossIdx(idx);
    setEnemyHp(scaledHp);
    setRemovedOpts([]);
    setCombo(0);
    setCurrentQ(generateQuestion(ENEMIES[idx].chap));
    setView('battle');
    playSound('summon');
    showToast(`Engaged ${ENEMIES[idx].name}! (Threat: ${(difficultyMultiplier * 100).toFixed(0)}%)`, 'warn');
  };

  const castAbility = (abiId: string) => {
    const abi = ABILITIES.find(a => a.id === abiId);
    if (!abi) return;

    if (player.mp < abi.cost) {
      playSound('error');
      return showToast("Not enough MP!", "error");
    }

    savePlayerState(p => ({ ...p, mp: p.mp - abi.cost }));

    if (abiId === 'heal') {
      savePlayerState(p => ({ ...p, hp: Math.min(p.maxHp, p.hp + 40) }));
      playSound('heal');
      showToast("Healed 40 HP!", "success");
      doEffect("bg-green-500/20", false);
    } 
    else if (abiId === 'fifty') {
      if (!currentQ) return;
      const wrongIdxs = currentQ.opts.map((o, i) => o.right ? -1 : i).filter(i => i !== -1);
      const availableWrong = wrongIdxs.filter(i => !removedOpts.includes(i));
      
      if (availableWrong.length > 0) {
        setRemovedOpts(prev => [...prev, availableWrong[Math.floor(Math.random() * availableWrong.length)]]);
        playSound('heal');
        showToast("Removed one wrong answer!", "success");
      } else {
        showToast("No more wrong answers to remove!", "warn");
      }
    }
    else if (abiId === 'summon') {
      setEnemyHp(p => Math.max(1, p * 0.5));
      playSound('crit');
      vibrate([200, 100, 200]);
      doEffect("bg-purple-500/40", true);
      showToast("Teacher Summoned! Boss HP halved!", "success");
    }
    else if (abiId === 'parry') {
      showToast("Time Stop activated! (Visual only for now)", "info");
    }
  };

  const buyItem = (item: any) => {
    if (player.gold < item.cost) {
      playSound('error');
      return showToast("Broke.", "error");
    }
    
    savePlayerState(p => {
      const n = { ...p, gold: p.gold - item.cost };
      if (item.type === 'consumable') {
        n.inventory = [...n.inventory, item.id];
      }
      if (item.type === 'upgrade') {
        if (item.id === 'max_hp') { n.maxHp += 50; n.hp += 50; }
        if (item.id === 'max_mp') { n.maxMp += 30; n.mp += 30; }
      }
      if (item.type === 'ability' && !n.abilities.includes(item.id)) {
        n.abilities = [...n.abilities, item.id];
      }
      if (item.type === 'weapon') {
        n.inventory = [...n.inventory, item.id];
      }
      if (item.type === 'familiar' && !n.familiars.includes(item.id)) {
        n.familiars = [...n.familiars, item.id];
      }
      return n;
    });
    playSound('buy');
    showToast("Purchased!", "success");
  };

  const useItem = (itemId: string) => {
    const itemDef = ITEMS.find(i => i.id === itemId);
    if (!itemDef) return;

    savePlayerState(p => {
      const idx = p.inventory.indexOf(itemId);
      if (idx === -1) return p;
      
      const newInv = [...p.inventory];
      newInv.splice(idx, 1);
      
      const n = { ...p, inventory: newInv };
      if (itemId === 'hp_pot') { n.hp = Math.min(n.maxHp, n.hp + 50); }
      if (itemId === 'mp_pot') { n.mp = Math.min(n.maxMp, n.mp + 30); }
      return n;
    });
    
    playSound('heal');
    showToast(`Used ${itemDef.name}!`, 'success');
  };

  const equipWeapon = (weaponId: string) => {
    savePlayerState(p => ({ ...p, equipment: { ...p.equipment, weapon: weaponId } }));
    playSound('buy');
    showToast("Weapon equipped!", "success");
  };

  const craftItem = (recipeId: string) => {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    savePlayerState(p => {
      const newMats = { ...p.materials };
      recipe.ingredients.forEach(ing => {
        newMats[ing.id] -= ing.count;
      });
      return {
        ...p,
        materials: newMats,
        passives: [...p.passives, recipeId]
      };
    });
    playSound('summon');
    doEffect("bg-orange-500/30", true);
    showToast(`Crafted ${recipe.name}!`, 'success');
  };

  const unlockTalent = (talentId: string) => {
    const talent = TALENTS.find(t => t.id === talentId);
    if (!talent) return;

    if (player.skillPoints < talent.cost) {
      playSound('error');
      return showToast("Not enough KP!", "error");
    }

    savePlayerState(p => {
      const n = { ...p, skillPoints: p.skillPoints - talent.cost, talents: [...p.talents, talentId] };
      if (talent.type === 'stat') {
        if (talent.target === 'maxHp') { n.maxHp += talent.value; n.hp += talent.value; }
        if (talent.target === 'maxMp') { n.maxMp += talent.value; n.mp += talent.value; }
        if (talent.target === 'baseDmg') { /* handled in combat */ }
      }
      return n;
    });
    playSound('buy');
    showToast(`Unlocked ${talent.name}!`, 'success');
  };

  const upgradeRoom = (roomId: string) => {
    const currentLevel = player.academy?.[roomId] || 0;
    const roomDefs = [
      { id: 'studyHall', levels: [{ cost: 200 }, { cost: 500 }, { cost: 1200 }] },
      { id: 'cafeteria', levels: [{ cost: 150 }, { cost: 400 }, { cost: 1000 }] },
      { id: 'library', levels: [{ cost: 300 }, { cost: 800 }, { cost: 2000 }] }
    ];
    const roomDef = roomDefs.find(r => r.id === roomId);

    if (!roomDef) return;
    const nextLevel = roomDef.levels[currentLevel];
    if (!nextLevel || player.gold < nextLevel.cost) {
      playSound('error');
      return showToast("Insufficient funds or max rank.", "error");
    }

    savePlayerState(p => ({
      ...p,
      gold: p.gold - nextLevel.cost,
      academy: { ...p.academy, [roomId]: currentLevel + 1 }
    }));
    playSound('buy');
    showToast(`${roomId} upgraded!`, "success");
  };

  const handleStrike = (opt: any, idx: number, timeTaken: number) => {
    if (removedOpts.includes(idx) || !currentQ) return;

    if (opt.right) {
      const isParry = timeTaken <= 2.0;
      let multiplier = 1 + (combo * 0.1);
      
      // Elemental Weakness
      const bossDef = ENEMIES[bossIdx];
      const isSuperEffective = currentQ.element === (bossDef as any).weakness;
      if (isSuperEffective) {
        multiplier *= 1.5;
        showToast("SUPER EFFECTIVE! 💥", "success");
        doEffect("bg-cyan-400/20", true);
      }

      // Stance Modifier
      if (player.stance === 'Defensive') {
        multiplier *= 0.5; // Half damage
      }
      
      // Limit Break Check
      const isLimitBreak = player.limitBreak >= 100;
      if (isLimitBreak) {
        multiplier *= 2.5; // Massive damage
      }

      // Weapon Bonus
      let baseDmg = opt.dmg || 50;
      let critChance = 0;
      if (player.passives.includes('passive_crit')) critChance += 5;
      if (player.talents.includes('crit_1')) critChance += 5;

      if (player.equipment.weapon) {
        const weapon = WEAPONS.find(w => w.id === player.equipment.weapon);
        if (weapon?.bonus.target === 'baseDmg') {
          baseDmg += weapon.bonus.value;
        }
        if (weapon?.bonus.target === 'critChance') {
          critChance += weapon.bonus.value;
        }
      }

      const isCrit = Math.random() * 100 <= critChance;
      if (isCrit) {
        multiplier *= 2;
        showToast("CRITICAL HIT! 🎯", "success");
      }
      
      if (player.talents.includes('dmg_1')) baseDmg += 5;
      
      const finalDmg = Math.floor(baseDmg * multiplier * (isParry ? 1.5 : 1));

      // Build or Reset Limit Break
      savePlayerState(p => ({ ...p, limitBreak: isLimitBreak ? 0 : Math.min(100, p.limitBreak + 25) }));

      setEnemyHp(p => Math.max(0, p - finalDmg));
      setCombo(c => {
        const newCombo = c + 1;
        savePlayerState(p => ({ ...p, stats: { ...p.stats, highestCombo: Math.max(p.stats.highestCombo, newCombo) } }));
        return newCombo;
      });
      
      // Passive Regen
      if (player.passives.includes('passive_regen')) {
        savePlayerState(p => ({ ...p, hp: Math.min(p.maxHp, p.hp + 5) }));
      }
      
      if (isParry) {
        playSound('crit');
        vibrate([100, 50, 100]);
        doEffect("bg-yellow-400/30", true);
        showToast(`PERFECT PARRY! ${finalDmg} DMG`, "success");
        savePlayerState(p => ({ ...p, stats: { ...p.stats, perfectParries: p.stats.perfectParries + 1 } }));
      } else {
        playSound('hit');
        vibrate(50);
        doEffect("bg-white/20", false);
        showToast(`Hit! ${finalDmg} DMG`, "success");
      }
      
      setRemovedOpts([]);
      
      if (enemyHp - finalDmg <= 0) {
        // Boss Defeated
        let reward = 50 + (bossIdx * 20) + (combo * 5);
        if (player.passives.includes('passive_wealth')) reward = Math.floor(reward * 1.2);
        if (player.talents.includes('gold_1')) reward = Math.floor(reward * 1.05);
        
        const bossDef = ENEMIES[bossIdx];
        let droppedMat = null;
        
        // Handle Drops
        if (bossDef.drops && bossDef.drops.length > 0) {
          const drop = bossDef.drops[0];
          if (Math.random() <= drop.chance) {
            droppedMat = drop;
            savePlayerState(p => ({
              ...p,
              materials: {
                ...p.materials,
                [drop.id]: (p.materials[drop.id] || 0) + 1
              }
            }));
            
            // Trigger drop animation
            setDropAnim({ id: drop.id, icon: drop.icon, x: window.innerWidth / 2, y: window.innerHeight / 2 });
            setTimeout(() => setDropAnim(null), 1500);
          }
        }

        savePlayerState(p => ({ 
          ...p, 
          gold: p.gold + reward,
          skillPoints: p.skillPoints + 1,
          stats: { 
            ...p.stats, 
            bossesDefeated: p.stats.bossesDefeated + 1,
            goldEarned: p.stats.goldEarned + reward,
            winStreak: (p.stats.winStreak || 0) + 1
          }
        }));
        playSound('buy');
        showToast(`Defeated! Earned ${reward}G, 1 KP ${droppedMat ? `& ${droppedMat.name}!` : ''}`, "success");
        
        // Check achievements
        setTimeout(() => {
          ACHIEVEMENTS.forEach(ach => {
            if (!player.achievements.includes(ach.id) && ach.condition(player.stats)) {
              savePlayerState(p => ({ ...p, achievements: [...p.achievements, ach.id] }));
              showToast(`Achievement Unlocked: ${ach.name}!`, 'warn');
            }
          });
        }, 500);

        setTimeout(() => setView('menu'), 2000);
      } else {
        // Generate next question
        setTimeout(() => {
          setCurrentQ(generateQuestion(ENEMIES[bossIdx].chap));
        }, 500);
      }
    } else {
      // Miss
      setCombo(0);
      playSound('error');
      vibrate(200);
      doEffect("bg-red-500/40", true);
      
      const winStreak = player.stats?.winStreak || 0;
      const difficultyMultiplier = 1 + (winStreak * 0.05);
      const isPhaseTwo = enemyHp <= Math.floor(ENEMIES[bossIdx].hp * difficultyMultiplier) / 2;
      
      let dmg = Math.floor((30 + (bossIdx * 5)) * difficultyMultiplier);
      if (isPhaseTwo) {
        dmg = Math.floor(dmg * 1.5);
        showToast("BOSS ENRAGED! 💢", "error");
      }

      savePlayerState(p => ({ ...p, hp: Math.max(0, p.hp - dmg) }));
      setLastExplanation(currentQ.explanation);
      showToast(`Miss! Took ${dmg} DMG.`, "error");
      
      if (player.hp - dmg <= 0) {
        savePlayerState(p => ({ ...p, stats: { ...p.stats, winStreak: 0 } }));
        setTimeout(() => setView('dead'), 1000);
      } else {
        setTimeout(() => {
          setCurrentQ(generateQuestion(ENEMIES[bossIdx].chap));
          setRemovedOpts([]);
        }, 1000);
      }
    }
  };

  const handleRespawn = () => {
    if (player.gold >= 100) {
      savePlayerState(p => ({ ...p, gold: p.gold - 100, hp: Math.floor(p.maxHp * 0.5) }));
      setView('battle');
      showToast("Respawned! Fight continues.", "success");
    } else {
      showToast("Not enough gold to respawn!", "error");
    }
  };

  return (
    <div className="w-full h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-indigo-500 overflow-hidden relative z-10">
      {/* Remove crt-lines overlay and flash lines */}
      <div className={`fixed inset-0 pointer-events-none transition-colors duration-100 z-40 ${flash}`} />

      <ToastContainer toasts={toasts} />

      {/* Drop Animation Overlay */}
      <AnimatePresence>
        {dropAnim && (
          <motion.div
            initial={{ opacity: 0, scale: 0, x: dropAnim.x, y: dropAnim.y }}
            animate={{ 
              opacity: [0, 1, 1, 0], 
              scale: [0, 2, 1.5, 0.5],
              x: [dropAnim.x, dropAnim.x, dropAnim.x, window.innerWidth - 50], // Move towards top right
              y: [dropAnim.y, dropAnim.y - 100, dropAnim.y - 50, 50]
            }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="fixed z-50 text-6xl drop-shadow-[0_0_20px_rgba(255,255,255,0.8)] pointer-events-none"
          >
            {dropAnim.icon}
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`flex-1 flex flex-col min-h-0 relative z-10 transition-transform ${shake ? 'animate-[jiggle_0.2s_ease-in-out_infinite]' : ''}`}>
        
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

        {/* NAVIGATION - Orbital Menu */}
        {view !== 'battle' && view !== 'dead' && view !== 'abyss_battle' && view !== 'raid_battle' && (
          <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 glass-panel-dark rounded-full px-6 py-3 flex gap-2 shadow-2xl z-50 overflow-x-auto max-w-[90vw] scrollbar-hide border border-slate-700/50">
            {['menu', 'academy', 'abyss', 'raid', 'grimoire', 'shop', 'inventory', 'forge', 'achievements', 'talents', 'settings'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setView(tab as any)} 
                className={`px-4 py-2 rounded-full font-bold uppercase text-xs tracking-widest transition-all relative whitespace-nowrap
                  ${view === tab ? 'text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-white/10'}`}
              >
                {view === tab && (
                  <motion.div layoutId="nav-pill" className="absolute inset-0 bg-indigo-500 rounded-full -z-10 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                )}
                <span className="relative z-10">{tab === 'menu' ? 'Hunts' : tab === 'academy' ? 'Campus' : tab}</span>
              </button>
            ))}
          </nav>
        )}

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gradient-to-br from-slate-100 via-white to-slate-200 relative">
          <AnimatePresence mode="wait">
            {view === 'menu' && (
              player.dungeon?.active 
                ? <DungeonView player={player} startNode={startDungeonNode} />
                : <MenuView startFight={startFight} playerStats={player.stats} startDungeon={startDungeon} />
            )}
            {view === 'grimoire' && <GrimoireView />}
            {view === 'shop' && <ShopView player={player} buyItem={buyItem} />}
            {view === 'inventory' && <InventoryView player={player} useItem={useItem} equipWeapon={equipWeapon} />}
            {view === 'forge' && <ForgeView player={player} craftItem={craftItem} />}
            {view === 'academy' && <AcademyView player={player} upgradeRoom={upgradeRoom} />}
            {view === 'achievements' && <AchievementsView player={player} />}
            {view === 'talents' && <TalentTreeView player={player} unlockTalent={unlockTalent} />}
            {view === 'settings' && <SettingsView player={player} setPlayer={savePlayerState} userId={userId} login={login} logout={logout} />}
            {view === 'abyss' && <AbyssView startAbyss={() => setView('abyss_battle')} />}
            {view === 'abyss_battle' && (
              <motion.div key="abyss_battle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <AbyssBattleView 
                  player={player}
                  setPlayer={savePlayerState}
                  endRun={async (depth) => {
                    showToast(`Abyss Run Ended at Depth ${depth}!`, 'warn');
                    setView('abyss');
                    if (userId && depth > 1) {
                      try {
                        const runRef = doc(collection(db, 'abyss_runs'));
                        await setDoc(runRef, {
                          uid: userId,
                          displayName: auth.currentUser?.displayName || 'Anonymous Slayer',
                          depth,
                          createdAt: serverTimestamp()
                        });
                      } catch (e) {
                        console.error('Failed to save abyss run', e);
                      }
                    }
                  }}
                  modal={modal}
                  setModal={setModal}
                />
              </motion.div>
            )}
            {view === 'raid' && (
              <RaidView 
                userId={userId} 
                startRaid={(id) => {
                  setCurrentRaidId(id);
                  setView('raid_battle');
                }} 
              />
            )}
            {view === 'raid_battle' && currentRaidId && (
              <motion.div key="raid_battle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <RaidBattleView 
                  raidId={currentRaidId}
                  userId={userId}
                  leaveRaid={() => {
                    setCurrentRaidId(null);
                    setView('raid');
                  }}
                  modal={modal}
                  setModal={setModal}
                />
              </motion.div>
            )}
            {view === 'battle' && currentQ && (
              <motion.div key="battle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                <BattleView 
                  bossIdx={bossIdx}
                  enemyHp={enemyHp}
                  maxEnemyHp={Math.floor(ENEMIES[bossIdx].hp * (1 + ((player.stats?.winStreak || 0) * 0.05)))}
                  player={player}
                  setPlayer={savePlayerState}
                  question={currentQ}
                  castAbility={castAbility}
                  handleStrike={handleStrike}
                  removedOpts={removedOpts}
                  combo={combo}
                  enrageTime={10}
                  modal={modal}
                  setModal={setModal}
                />
              </motion.div>
            )}
            {view === 'dead' && (
              <DeathView 
                key="dead" 
                reset={() => { 
                  savePlayerState(p => ({ ...p, hp: p.maxHp, mp: p.maxMp, gold: 0 })); 
                  setView('menu'); 
                  setToasts([]); 
                }} 
                respawn={handleRespawn}
                lastExplanation={lastExplanation}
              />
            )}
          </AnimatePresence>

          {/* Modals */}
          <AnimatePresence>
            {modal !== 'none' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
              >
                <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-6">
                  <button 
                    onClick={() => setModal('none')}
                    className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-full z-50"
                  >
                    ❌
                  </button>
                  
                  {modal === 'inventory' && <InventoryView player={player} useItem={useItem} equipWeapon={equipWeapon} />}
                  {modal === 'shop' && <ShopView player={player} buyItem={buyItem} />}
                  {modal === 'pause' && (
                    <div className="text-center space-y-6 py-12">
                      <h2 className="text-4xl font-black uppercase tracking-widest text-white">Paused</h2>
                      <p className="text-slate-400">Take a breath. The null hypothesis isn't going anywhere.</p>
                      <div className="flex justify-center gap-4">
                        <button onClick={() => setModal('none')} className="bg-pink-600 hover:bg-pink-500 text-white font-bold px-8 py-3 rounded-xl uppercase tracking-widest transition-colors">Resume</button>
                        <button onClick={() => { setModal('none'); setView('menu'); }} className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-8 py-3 rounded-xl uppercase tracking-widest transition-colors">Flee (Lose Progress)</button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

