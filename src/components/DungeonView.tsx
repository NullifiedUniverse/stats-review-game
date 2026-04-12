import React from 'react';
import { motion } from 'motion/react';

type DungeonNode = {
  id: number;
  type: 'battle' | 'treasure' | 'event' | 'boss';
  label: string;
  icon: string;
  description: string;
};

export const DungeonView = ({ 
  player, 
  startNode 
}: { 
  player: any, 
  startNode: (node: DungeonNode) => void 
}) => {
  const nodes = player.dungeon?.nodes || [];
  const currentIndex = player.dungeon?.currentNode || 0;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto space-y-12 pb-32 pt-8"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest">Research Expedition</h2>
        <p className="text-slate-500 font-medium">Navigate the academic landscape. One does not simply pass the final exam.</p>
      </div>

      <div className="relative flex flex-col items-center gap-12 py-12">
        {/* Connecting Lines */}
        <div className="absolute top-0 bottom-0 w-1 bg-slate-200 left-1/2 -translate-x-1/2 z-0" />

        {nodes.map((node: DungeonNode, idx: number) => {
          const isPassed = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isLocked = idx > currentIndex;

          return (
            <motion.div 
              key={node.id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="relative z-10 w-full flex justify-center"
            >
              <motion.button
                whileHover={!isLocked && !isPassed ? { scale: 1.05 } : {}}
                whileTap={!isLocked && !isPassed ? { scale: 0.95 } : {}}
                disabled={isLocked || isPassed}
                onClick={() => startNode(node)}
                className={`relative group flex items-center gap-6 p-6 rounded-[2.5rem] border-2 transition-all w-full max-w-md
                  ${isCurrent 
                    ? 'glass-panel border-indigo-500 shadow-xl shadow-indigo-100 ring-4 ring-indigo-50 bg-white' 
                    : isPassed 
                      ? 'bg-slate-50 border-slate-200 opacity-60' 
                      : 'bg-white border-slate-100 opacity-40 grayscale blur-[0.5px]'}`}
              >
                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-inner transition-colors
                  ${isCurrent ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  {node.icon}
                </div>
                
                <div className="text-left flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Step {idx + 1}</span>
                    {isCurrent && <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />}
                  </div>
                  <h3 className="font-black text-xl text-slate-800 uppercase tracking-tight leading-tight">{node.label}</h3>
                  <p className="text-slate-500 text-xs font-medium mt-1 leading-relaxed">{node.description}</p>
                </div>

                {isPassed && (
                  <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg">
                    ✅
                  </div>
                )}
              </motion.button>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
