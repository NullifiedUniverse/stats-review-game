import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ITEMS, ABILITIES } from '../data/content';

type PlayerState = {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  gold: number;
  abilities: string[];
  inventory: string[];
};

export const ShopView = ({ 
  player, 
  buyItem
}: { 
  player: PlayerState; 
  buyItem: (item: any) => void;
  key?: string;
}) => {
  const [purchasedItemId, setPurchasedItemId] = useState<string | null>(null);

  const handleBuy = (item: any) => {
    if (player.gold >= item.cost) {
      setPurchasedItemId(item.id);
      setTimeout(() => setPurchasedItemId(null), 1000);
    }
    buyItem(item);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto space-y-8 pb-8"
    >
      <div className="text-center">
        <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-2">Black Market</h2>
        <motion.p 
          key={player.gold}
          initial={{ scale: 1.2, color: '#fff' }}
          animate={{ scale: 1, color: '#facc15' }}
          className="text-yellow-400 font-mono font-bold bg-yellow-900/30 inline-block px-4 py-1 rounded-full border border-yellow-700/50"
        >
          Balance: {player.gold}G
        </motion.p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Consumables & Upgrades</h3>
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
            className="grid gap-4"
          >
            {ITEMS.map((item) => (
              <motion.div 
                variants={{
                  hidden: { opacity: 0, x: -20 },
                  visible: { opacity: 1, x: 0 }
                }}
                key={item.id} 
                className="bg-slate-900 p-4 border border-slate-700 rounded-xl flex justify-between items-center hover:border-slate-500 transition-colors relative overflow-hidden"
              >
                <div className="flex items-center gap-4 relative z-10">
                  <div className="text-3xl bg-black/50 p-2 rounded-lg border border-slate-800">{item.icon}</div>
                  <div>
                    <div className="font-bold text-white text-lg">{item.name}</div>
                    <div className="text-sm text-slate-400">{item.desc}</div>
                  </div>
                </div>
                <div className="relative z-10">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBuy(item)} 
                    disabled={player.gold < item.cost}
                    className={`font-black px-6 py-3 rounded-lg transition-colors shadow-lg relative ${
                      player.gold >= item.cost 
                        ? 'bg-yellow-500 hover:bg-yellow-400 text-black' 
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {item.cost}G
                    <AnimatePresence>
                      {purchasedItemId === item.id && (
                        <motion.div
                          initial={{ opacity: 1, y: 0, scale: 0.5 }}
                          animate={{ opacity: 0, y: -50, scale: 1.5 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 flex items-center justify-center pointer-events-none text-2xl"
                        >
                          ✨
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
                {purchasedItemId === item.id && (
                  <motion.div 
                    initial={{ scale: 0, opacity: 0.5 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 bg-yellow-500/20 rounded-xl pointer-events-none"
                  />
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Abilities</h3>
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
            className="grid gap-4"
          >
            {ABILITIES.filter(a => a.id !== 'heal').map((abi) => {
              const owned = player.abilities.includes(abi.id);
              const cost = abi.id === 'summon' ? 500 : abi.id === 'parry' ? 300 : 150; // Arbitrary costs for skills
              
              return (
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, x: 20 },
                    visible: { opacity: 1, x: 0 }
                  }}
                  key={abi.id} 
                  className={`p-4 border rounded-xl flex justify-between items-center transition-colors relative overflow-hidden ${owned ? 'bg-slate-800/50 border-slate-700 opacity-70' : 'bg-slate-900 border-pink-900/50 hover:border-pink-500'}`}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className="text-3xl bg-black/50 p-2 rounded-lg border border-slate-800">{abi.icon}</div>
                    <div>
                      <div className="font-bold text-pink-400 text-lg">{abi.name}</div>
                      <div className="text-sm text-slate-400">{abi.desc} (Costs {abi.cost} MP)</div>
                    </div>
                  </div>
                  <div className="relative z-10">
                    {owned ? (
                      <span className="text-slate-500 font-bold px-4">OWNED</span>
                    ) : (
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleBuy({ ...abi, type: 'ability', cost })} 
                        disabled={player.gold < cost}
                        className={`font-black px-6 py-3 rounded-lg transition-colors shadow-lg relative ${
                          player.gold >= cost 
                            ? 'bg-pink-600 hover:bg-pink-500 text-white' 
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {cost}G
                        <AnimatePresence>
                          {purchasedItemId === abi.id && (
                            <motion.div
                              initial={{ opacity: 1, y: 0, scale: 0.5 }}
                              animate={{ opacity: 0, y: -50, scale: 1.5 }}
                              exit={{ opacity: 0 }}
                              className="absolute inset-0 flex items-center justify-center pointer-events-none text-2xl"
                            >
                              ✨
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    )}
                  </div>
                  {purchasedItemId === abi.id && (
                    <motion.div 
                      initial={{ scale: 0, opacity: 0.5 }}
                      animate={{ scale: 2, opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 bg-pink-500/20 rounded-xl pointer-events-none"
                    />
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
