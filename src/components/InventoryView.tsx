import React from 'react';
import { motion } from 'motion/react';
import { ITEMS, ALL_MATERIALS, WEAPONS, FAMILIARS } from '../data/content';

type InventoryProps = {
  player: any;
  useItem: (itemId: string) => void;
  equipWeapon: (weaponId: string) => void;
};

export const InventoryView = ({ player, useItem, equipWeapon }: InventoryProps) => {
  // Count consumables
  const consumables = player.inventory.filter((id: string) => ITEMS.some(i => i.id === id)).reduce((acc: any, id: string) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  // Get weapons from inventory
  const myWeapons = player.inventory.filter((id: string) => WEAPONS.some(w => w.id === id));

  // Sort consumables alphabetically
  const sortedConsumables = Object.entries(consumables).sort(([idA], [idB]) => {
    const itemA = ITEMS.find(i => i.id === idA);
    const itemB = ITEMS.find(i => i.id === idB);
    return (itemA?.name || '').localeCompare(itemB?.name || '');
  });

  // Sort materials alphabetically
  const sortedMaterials = Object.entries(player.materials || {}).sort(([idA], [idB]) => {
    const matA = ALL_MATERIALS.find(m => m.id === idA);
    const matB = ALL_MATERIALS.find(m => m.id === idB);
    return (matA?.name || '').localeCompare(matB?.name || '');
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto space-y-12 pb-32"
    >
      <div className="text-center">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest mb-2">Vault</h2>
        <p className="text-slate-500 font-medium">Equip your tools and manage research materials.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Loadout (Weapons & Familiars) */}
        <div className="lg:col-span-1 space-y-8">
          <section className="glass-panel p-6 rounded-3xl shadow-sm border-slate-200">
            <h3 className="text-xl font-bold text-emerald-600 uppercase mb-6 flex items-center gap-2">
              <span>✒️</span> Equipment
            </h3>
            
            <div className="space-y-6">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Active Quill</span>
                {player.equipment.weapon ? (
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center gap-4">
                    <div className="text-4xl">{WEAPONS.find(w => w.id === player.equipment.weapon)?.icon}</div>
                    <div>
                      <div className="font-bold text-emerald-900">{WEAPONS.find(w => w.id === player.equipment.weapon)?.name}</div>
                      <div className="text-[10px] text-emerald-600 font-bold uppercase">{WEAPONS.find(w => w.id === player.equipment.weapon)?.desc}</div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-dashed border-slate-300 p-4 rounded-2xl text-center text-slate-400 text-xs font-medium">
                    No weapon equipped
                  </div>
                )}
              </div>

              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Available in Bag</span>
                <div className="grid gap-2">
                  {myWeapons.length === 0 ? (
                    <p className="text-slate-400 text-[10px] italic">No spare tools.</p>
                  ) : (
                    myWeapons.map((id: string, i: number) => {
                      const w = WEAPONS.find(w => w.id === id);
                      const isEquipped = player.equipment.weapon === id;
                      if (!w) return null;
                      return (
                        <button 
                          key={i}
                          onClick={() => !isEquipped && equipWeapon(id)}
                          className={`w-full p-3 rounded-xl border flex items-center gap-3 transition-all text-left
                            ${isEquipped 
                              ? 'bg-emerald-100 border-emerald-300 opacity-50 cursor-default' 
                              : 'bg-white border-slate-200 hover:border-emerald-400 hover:shadow-md'}`}
                        >
                          <span className="text-2xl">{w.icon}</span>
                          <span className="font-bold text-slate-700 text-sm">{w.name}</span>
                          {isEquipped && <span className="ml-auto text-[10px] font-black text-emerald-600 uppercase">Equipped</span>}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="glass-panel p-6 rounded-3xl shadow-sm border-slate-200">
            <h3 className="text-xl font-bold text-purple-600 uppercase mb-6 flex items-center gap-2">
              <span>✨</span> Assistants
            </h3>
            <div className="grid gap-3">
              {player.familiars.length === 0 ? (
                <p className="text-slate-400 text-xs italic">No research assistants hired yet.</p>
              ) : (
                player.familiars.map((id: string) => {
                  const fam = FAMILIARS.find(f => f.id === id);
                  if (!fam) return null;
                  return (
                    <div key={id} className="bg-purple-50 border border-purple-100 p-3 rounded-xl flex items-center gap-3">
                      <span className="text-2xl">{fam.icon}</span>
                      <div>
                        <div className="font-bold text-purple-900 text-sm">{fam.name}</div>
                        <div className="text-[10px] text-purple-500 font-medium">{fam.desc}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Consumables & Materials */}
        <div className="lg:col-span-2 space-y-8">
          <section className="glass-panel p-6 rounded-3xl shadow-sm border-slate-200">
            <h3 className="text-xl font-bold text-indigo-600 uppercase mb-6 flex items-center gap-2">
              <span>🎒</span> Consumables
            </h3>
            {sortedConsumables.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-400 text-sm italic">Backpack is empty.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {sortedConsumables.map(([id, count]) => {
                  const itemDef = ITEMS.find(i => i.id === id);
                  if (!itemDef) return null;
                  return (
                    <div key={id} className="bg-white border border-slate-200 p-4 rounded-2xl flex justify-between items-center group hover:border-indigo-300 transition-all hover:shadow-md">
                      <div className="flex items-center gap-4">
                        <div className="text-4xl drop-shadow-sm">{itemDef.icon}</div>
                        <div>
                          <div className="font-bold text-slate-800">{itemDef.name} <span className="text-indigo-500 font-mono text-xs">x{count as number}</span></div>
                          <div className="text-[10px] text-slate-500 font-medium mt-0.5 line-clamp-1">{itemDef.desc}</div>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => useItem(id)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-black px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-200 shrink-0 ml-4"
                      >
                        Use
                      </motion.button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="glass-panel p-6 rounded-3xl shadow-sm border-slate-200">
            <h3 className="text-xl font-bold text-slate-400 uppercase mb-6 flex items-center gap-2">
              <span>💎</span> Research Materials
            </h3>
            {sortedMaterials.length === 0 ? (
              <p className="text-slate-400 text-sm italic text-center py-8">No samples collected.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {sortedMaterials.map(([id, count]) => {
                  if ((count as number) <= 0) return null;
                  const matDef = ALL_MATERIALS.find(m => m.id === id);
                  if (!matDef) return null;
                  return (
                    <div key={id} className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex flex-col items-center text-center gap-2 group hover:bg-white hover:shadow-sm transition-all">
                      <div className="text-3xl grayscale group-hover:grayscale-0 transition-all">{matDef.icon}</div>
                      <div>
                        <div className="font-bold text-slate-700 text-xs line-clamp-1">{matDef.name}</div>
                        <div className="text-emerald-600 font-black font-mono text-[10px]">x{count as number}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

      </div>
    </motion.div>
  );
};
