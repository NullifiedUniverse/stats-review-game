import React from 'react';
import { motion } from 'motion/react';
import { ITEMS, ALL_MATERIALS } from '../data/content';

type InventoryProps = {
  player: any;
  useItem: (itemId: string) => void;
  key?: string;
};

export const InventoryView = ({ player, useItem }: InventoryProps) => {
  // Count consumables
  const consumables = player.inventory.reduce((acc: any, id: string) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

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
      className="max-w-4xl mx-auto space-y-8 pb-8"
    >
      <div className="text-center">
        <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-2">Stash</h2>
        <p className="text-slate-400 text-sm">Manage your consumables and materials.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Consumables */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-pink-400 uppercase mb-4 flex items-center gap-2">
            <span>🎒</span> Consumables
          </h3>
          {sortedConsumables.length === 0 ? (
            <p className="text-slate-500 text-sm italic">No consumables in stash.</p>
          ) : (
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
              className="space-y-3"
            >
              {sortedConsumables.map(([id, count]) => {
                const itemDef = ITEMS.find(i => i.id === id);
                if (!itemDef) return null;
                return (
                  <motion.div 
                    variants={{
                      hidden: { opacity: 0, x: -20 },
                      visible: { opacity: 1, x: 0 }
                    }}
                    key={id} 
                    className="bg-slate-800 border border-slate-700 p-3 rounded-xl flex justify-between items-center group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{itemDef.icon}</div>
                      <div>
                        <div className="font-bold text-white">{itemDef.name} <span className="text-pink-400">x{count as number}</span></div>
                        <div className="text-xs text-slate-400 italic mt-0.5 group-hover:text-slate-300 transition-colors">{itemDef.desc}</div>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => useItem(id)}
                      className="bg-pink-600 hover:bg-pink-500 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors shrink-0 ml-2"
                    >
                      Use
                    </motion.button>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Materials */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-emerald-400 uppercase mb-4 flex items-center gap-2">
            <span>💎</span> Materials
          </h3>
          {sortedMaterials.length === 0 ? (
            <p className="text-slate-500 text-sm italic">No materials collected.</p>
          ) : (
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
              className="grid grid-cols-1 gap-3"
            >
              {sortedMaterials.map(([id, count]) => {
                if ((count as number) <= 0) return null;
                const matDef = ALL_MATERIALS.find(m => m.id === id);
                if (!matDef) return null;
                return (
                  <motion.div 
                    variants={{
                      hidden: { opacity: 0, x: 20 },
                      visible: { opacity: 1, x: 0 }
                    }}
                    key={id} 
                    className="bg-slate-800 border border-slate-700 p-3 rounded-xl flex items-center gap-3 group"
                  >
                    <div className="text-2xl">{matDef.icon}</div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center">
                        <div className="font-bold text-white text-sm">{matDef.name}</div>
                        <div className="text-emerald-400 font-mono text-xs font-bold">x{count as number}</div>
                      </div>
                      <div className="text-xs text-slate-400 italic mt-0.5 group-hover:text-slate-300 transition-colors">{(matDef as any).desc}</div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
