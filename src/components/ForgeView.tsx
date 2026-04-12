import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RECIPES, ALL_MATERIALS } from '../data/content';

type ForgeProps = {
  player: any;
  craftItem: (recipeId: string) => void;
};

export const ForgeView = ({ player, craftItem }: ForgeProps) => {
  const [craftedId, setCraftedId] = useState<string | null>(null);

  const handleCraft = (recipeId: string) => {
    craftItem(recipeId);
    setCraftedId(recipeId);
    setTimeout(() => setCraftedId(null), 2000); 
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-12 pb-32 relative"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest mb-2">Synthesis Lab</h2>
        <p className="text-slate-500 font-medium">Transmute research samples into permanent passive enhancements.</p>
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
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              key={recipe.id} 
              className={`relative glass-panel rounded-3xl p-6 transition-all overflow-hidden border
                ${isOwned ? 'border-emerald-400 bg-emerald-50/20 opacity-80' : 'border-slate-200 hover:border-orange-400 hover:shadow-xl'}`}
            >
              
              <AnimatePresence>
                {isJustCrafted && (
                  <motion.div 
                    initial={{ opacity: 1, scale: 0 }}
                    animate={{ opacity: 0, scale: 3 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute inset-0 bg-gradient-to-r from-orange-400/30 via-yellow-300/30 to-orange-400/30 z-0 pointer-events-none"
                  />
                )}
              </AnimatePresence>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative z-10">
                
                <div className="flex items-center gap-6">
                  <motion.div 
                    animate={isJustCrafted ? { rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] } : {}}
                    className="text-5xl w-20 h-20 flex items-center justify-center bg-white rounded-2xl shadow-sm border border-slate-100"
                  >
                    {recipe.icon}
                  </motion.div>
                  <div>
                    <h3 className="font-black text-2xl text-slate-800 uppercase tracking-tight">{recipe.name}</h3>
                    <p className="text-slate-500 text-sm mt-1 font-medium leading-relaxed max-w-md">{recipe.desc}</p>
                  </div>
                </div>

                <div className="flex flex-col md:items-end gap-6 w-full md:w-auto">
                  <div className="flex flex-wrap gap-2">
                    {recipe.ingredients.map(ing => {
                      const matDef = ALL_MATERIALS.find(m => m.id === ing.id);
                      const playerHas = player.materials?.[ing.id] || 0;
                      const hasEnough = playerHas >= ing.count;
                      
                      return (
                        <div key={ing.id} className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-colors
                          ${hasEnough ? 'bg-white border-slate-200' : 'bg-red-50 border-red-100 opacity-60'}`}>
                          <span className="text-xl" title={matDef?.name}>{matDef?.icon}</span>
                          <span className={`text-xs font-black font-mono ${hasEnough ? 'text-emerald-600' : 'text-red-500'}`}>
                            {playerHas}/{ing.count}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {isOwned ? (
                    <div className="bg-emerald-100 text-emerald-700 font-black px-8 py-3 rounded-2xl border border-emerald-200 uppercase tracking-widest text-xs shadow-sm">
                      Synthesized
                    </div>
                  ) : (
                    <motion.button
                      whileHover={canCraft ? { scale: 1.02, y: -2 } : {}}
                      whileTap={canCraft ? { scale: 0.98 } : {}}
                      onClick={() => handleCraft(recipe.id)}
                      disabled={!canCraft}
                      className={`font-black uppercase tracking-widest px-10 py-3 rounded-2xl transition-all shadow-lg w-full md:w-auto text-sm
                        ${canCraft 
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-orange-200' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200 shadow-none'}`}
                    >
                      Transmute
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
