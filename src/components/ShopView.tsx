import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ITEMS, ABILITIES, WEAPONS, FAMILIARS } from '../data/content';

type PlayerState = {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  gold: number;
  abilities: string[];
  inventory: string[];
  equipment: { weapon: string | null };
  familiars: string[];
};

export const ShopView = ({ 
  player, 
  buyItem
}: { 
  player: PlayerState; 
  buyItem: (item: any) => void;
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
      className="max-w-4xl mx-auto space-y-12 pb-32"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest">Black Market</h2>
        <motion.div 
          key={player.gold}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center gap-3 bg-yellow-50 border border-yellow-200 px-6 py-2 rounded-full shadow-sm"
        >
          <span className="text-2xl">💰</span>
          <span className="text-yellow-700 font-black text-xl font-mono">{player.gold}G</span>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Consumables */}
        <section>
          <h3 className="text-lg font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2 px-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500">🎒</span>
            Supplies
          </h3>
          <div className="grid gap-4">
            {ITEMS.map((item) => (
              <div key={item.id} className="perspective-1000 h-32 w-full cursor-pointer group">
                <motion.div
                  className="w-full h-full relative transform-style-3d transition-transform duration-500 group-hover:rotate-y-180"
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden glass-panel p-4 rounded-2xl flex items-center gap-4 border-slate-200 shadow-sm group-hover:shadow-md transition-shadow">
                    <div className="text-5xl drop-shadow-sm">{item.icon}</div>
                    <div className="flex-1">
                      <div className="font-bold text-slate-800 text-lg">{item.name}</div>
                      <div className="text-indigo-600 font-black font-mono">{item.cost}G</div>
                    </div>
                    <div className="text-slate-300 group-hover:text-indigo-300 transition-colors">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 glass-panel-dark p-4 rounded-2xl flex flex-col justify-center items-center text-center border-indigo-500/30">
                    <p className="text-xs text-slate-200 mb-3 font-medium px-2">{item.desc}</p>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleBuy(item); }} 
                      disabled={player.gold < item.cost}
                      className={`w-full py-2 rounded-xl font-black uppercase tracking-widest text-xs transition-all
                        ${player.gold >= item.cost 
                          ? 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/20' 
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                    >
                      {purchasedItemId === item.id ? "Success!" : `Buy ${item.cost}G`}
                    </button>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </section>

        {/* Abilities */}
        <section>
          <h3 className="text-lg font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2 px-2">
            <span className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-500">✨</span>
            Techniques
          </h3>
          <div className="grid gap-4">
            {ABILITIES.filter(a => a.id !== 'heal').map((abi) => {
              const owned = player.abilities.includes(abi.id);
              const cost = abi.id === 'summon' ? 500 : abi.id === 'parry' ? 300 : 150;
              
              return (
                <div key={abi.id} className={`perspective-1000 h-32 w-full cursor-pointer group ${owned ? 'pointer-events-none opacity-60' : ''}`}>
                  <motion.div
                    className="w-full h-full relative transform-style-3d transition-transform duration-500 group-hover:rotate-y-180"
                  >
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden glass-panel p-4 rounded-2xl flex items-center gap-4 border-slate-200 shadow-sm">
                      <div className="text-5xl drop-shadow-sm">{abi.icon}</div>
                      <div className="flex-1">
                        <div className="font-bold text-slate-800 text-lg">{abi.name}</div>
                        {owned ? (
                          <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest">Mastered</span>
                        ) : (
                          <div className="text-pink-600 font-black font-mono">{cost}G</div>
                        )}
                      </div>
                      {!owned && (
                        <div className="text-slate-300 group-hover:text-pink-300 transition-colors">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                        </div>
                      )}
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 glass-panel-dark p-4 rounded-2xl flex flex-col justify-center items-center text-center border-pink-500/30">
                      <p className="text-xs text-slate-200 mb-3 font-medium px-2">{abi.desc} <br/><span className="text-pink-400 font-mono">Cost: {abi.cost}MP</span></p>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleBuy({ ...abi, type: 'ability', cost }); }} 
                        disabled={player.gold < cost}
                        className={`w-full py-2 rounded-xl font-black uppercase tracking-widest text-xs transition-all
                          ${player.gold >= cost 
                            ? 'bg-pink-600 hover:bg-pink-500 text-white shadow-lg shadow-pink-500/20' 
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                      >
                        {purchasedItemId === abi.id ? "Learned!" : `Unlock ${cost}G`}
                      </button>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Weapons */}
        <section>
          <h3 className="text-lg font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2 px-2">
            <span className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">✒️</span>
            Tools of Trade
          </h3>
          <div className="grid gap-4">
            {WEAPONS.map((weapon) => {
              const owned = player.inventory.includes(weapon.id) || player.equipment.weapon === weapon.id;
              
              return (
                <div key={weapon.id} className={`perspective-1000 h-32 w-full cursor-pointer group ${owned ? 'pointer-events-none opacity-60' : ''}`}>
                  <motion.div
                    className="w-full h-full relative transform-style-3d transition-transform duration-500 group-hover:rotate-y-180"
                  >
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden glass-panel p-4 rounded-2xl flex items-center gap-4 border-slate-200 shadow-sm">
                      <div className="text-5xl drop-shadow-sm">{weapon.icon}</div>
                      <div className="flex-1">
                        <div className="font-bold text-slate-800 text-lg">{weapon.name}</div>
                        {owned ? (
                          <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest">Obtained</span>
                        ) : (
                          <div className="text-emerald-600 font-black font-mono">{weapon.cost}G</div>
                        )}
                      </div>
                      {!owned && (
                        <div className="text-slate-300 group-hover:text-emerald-300 transition-colors">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                        </div>
                      )}
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 glass-panel-dark p-4 rounded-2xl flex flex-col justify-center items-center text-center border-emerald-500/30">
                      <p className="text-xs text-slate-200 mb-3 font-medium px-2">{weapon.desc}</p>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleBuy({ ...weapon, type: 'weapon' }); }} 
                        disabled={player.gold < weapon.cost}
                        className={`w-full py-2 rounded-xl font-black uppercase tracking-widest text-xs transition-all
                          ${player.gold >= weapon.cost 
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                      >
                        {purchasedItemId === weapon.id ? "Bought!" : `Buy ${weapon.cost}G`}
                      </button>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Familiars */}
        <section>
          <h3 className="text-lg font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2 px-2">
            <span className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-500">✨</span>
            Assistants
          </h3>
          <div className="grid gap-4">
            {FAMILIARS.map((fam) => {
              const owned = player.familiars.includes(fam.id);
              
              return (
                <div key={fam.id} className={`perspective-1000 h-32 w-full cursor-pointer group ${owned ? 'pointer-events-none opacity-60' : ''}`}>
                  <motion.div
                    className="w-full h-full relative transform-style-3d transition-transform duration-500 group-hover:rotate-y-180"
                  >
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden glass-panel p-4 rounded-2xl flex items-center gap-4 border-slate-200 shadow-sm">
                      <div className="text-5xl drop-shadow-sm">{fam.icon}</div>
                      <div className="flex-1">
                        <div className="font-bold text-slate-800 text-lg">{fam.name}</div>
                        {owned ? (
                          <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest">Hired</span>
                        ) : (
                          <div className="text-purple-600 font-black font-mono">{fam.cost}G</div>
                        )}
                      </div>
                      {!owned && (
                        <div className="text-slate-300 group-hover:text-purple-300 transition-colors">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                        </div>
                      )}
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 glass-panel-dark p-4 rounded-2xl flex flex-col justify-center items-center text-center border-purple-500/30">
                      <p className="text-xs text-slate-200 mb-3 font-medium px-2">{fam.desc}</p>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleBuy({ ...fam, type: 'familiar' }); }} 
                        disabled={player.gold < fam.cost}
                        className={`w-full py-2 rounded-xl font-black uppercase tracking-widest text-xs transition-all
                          ${player.gold >= fam.cost 
                            ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20' 
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                      >
                        {purchasedItemId === fam.id ? "Contracted!" : `Hire ${fam.cost}G`}
                      </button>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </motion.div>
  );
};
