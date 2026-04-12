import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RECIPES, ALL_MATERIALS } from '../data/content';

type ForgeProps = {
  player: any;
  craftItem: (recipeId: string) => void;
  key?: string;
};

export const ForgeView = ({ player, craftItem }: ForgeProps) => {
  const [craftedId, setCraftedId] = useState<string | null>(null);

  const handleCraft = (recipeId: string) => {
    craftItem(recipeId);
    setCraftedId(recipeId);
    setTimeout(() => setCraftedId(null), 2000); // Reset animation state
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto space-y-8 pb-8 relative"
    >
      <div className="text-center">
        <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-2">The Forge</h2>
        <p className="text-slate-400 text-sm">Combine boss drops to craft powerful passive abilities.</p>
      </div>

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
        className="grid gap-6"
      >
        {RECIPES.map((recipe) => {
          const isOwned = player.passives?.includes(recipe.id);
          const isJustCrafted = craftedId === recipe.id;
          
          let canCraft = true;
          const missingMats: string[] = [];
          
          recipe.ingredients.forEach(ing => {
            const playerHas = player.materials?.[ing.id] || 0;
            if (playerHas < ing.count) {
              canCraft = false;
              missingMats.push(ing.id);
            }
          });

          return (
            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              key={recipe.id} 
              className={`relative bg-slate-900/80 border rounded-2xl p-6 transition-colors overflow-hidden ${isOwned ? 'border-emerald-500/50 opacity-70' : 'border-slate-700 hover:border-orange-500/50'}`}
            >
              
              {/* Crafting Particle Burst Effect */}
              <AnimatePresence>
                {isJustCrafted && (
                  <motion.div 
                    initial={{ opacity: 1, scale: 0 }}
                    animate={{ opacity: 0, scale: 3 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute inset-0 bg-gradient-to-r from-orange-500/50 via-yellow-400/50 to-orange-500/50 z-0 pointer-events-none"
                  />
                )}
              </AnimatePresence>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                
                {/* Info */}
                <div className="flex items-center gap-4">
                  <motion.div 
                    animate={isJustCrafted ? { rotate: [0, 15, -15, 0], scale: [1, 1.5, 1] } : {}}
                    transition={{ duration: 0.5 }}
                    className="text-4xl bg-black/50 p-3 rounded-xl border border-slate-800"
                  >
                    {recipe.icon}
                  </motion.div>
                  <div>
                    <h3 className="font-black text-xl text-orange-400 uppercase tracking-tight">{recipe.name}</h3>
                    <p className="text-slate-300 text-sm mt-1">{recipe.desc}</p>
                  </div>
                </div>

                {/* Ingredients & Craft Button */}
                <div className="flex flex-col items-end gap-4 w-full md:w-auto">
                  <div className="flex gap-3">
                    {recipe.ingredients.map(ing => {
                      const matDef = ALL_MATERIALS.find(m => m.id === ing.id);
                      const playerHas = player.materials?.[ing.id] || 0;
                      const hasEnough = playerHas >= ing.count;
                      
                      return (
                        <div key={ing.id} className={`flex flex-col items-center p-2 rounded-lg border ${hasEnough ? 'bg-slate-800 border-slate-600' : 'bg-red-950/30 border-red-900/50'}`}>
                          <span className="text-xl mb-1" title={matDef?.name}>{matDef?.icon}</span>
                          <span className={`text-xs font-mono font-bold ${hasEnough ? 'text-emerald-400' : 'text-red-400'}`}>
                            {playerHas}/{ing.count}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {isOwned ? (
                    <div className="bg-emerald-900/30 text-emerald-400 font-bold px-6 py-2 rounded-lg border border-emerald-800">
                      CRAFTED
                    </div>
                  ) : (
                    <motion.button
                      whileHover={canCraft ? { scale: 1.05 } : {}}
                      whileTap={canCraft ? { scale: 0.95 } : {}}
                      onClick={() => handleCraft(recipe.id)}
                      disabled={!canCraft}
                      className={`font-black uppercase tracking-widest px-8 py-3 rounded-xl transition-all shadow-lg w-full md:w-auto
                        ${canCraft 
                          ? 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white shadow-[0_0_20px_rgba(234,88,12,0.4)]' 
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                    >
                      Craft
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
};
