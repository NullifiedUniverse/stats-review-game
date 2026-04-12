import React from 'react';
import { motion } from 'motion/react';

type AcademyProps = {
  player: any;
  upgradeRoom: (room: string) => void;
};

export const AcademyView = ({ player, upgradeRoom }: AcademyProps) => {
  const rooms = [
    { 
      id: 'studyHall', 
      name: 'Grand Study Hall', 
      icon: '🏛️', 
      desc: 'Increases Knowledge Point (KP) gain from bosses.', 
      levels: [
        { cost: 200, effect: '+1 bonus KP' },
        { cost: 500, effect: '+2 bonus KP' },
        { cost: 1200, effect: '+3 bonus KP' }
      ]
    },
    { 
      id: 'cafeteria', 
      name: 'Scholar Cafeteria', 
      icon: '☕', 
      desc: 'Increases health recovery from items and abilities.', 
      levels: [
        { cost: 150, effect: '+10% Healing' },
        { cost: 400, effect: '+25% Healing' },
        { cost: 1000, effect: '+50% Healing' }
      ]
    },
    { 
      id: 'library', 
      name: 'Great Library', 
      icon: '📚', 
      desc: 'Reduces the cost of all spells and techniques.', 
      levels: [
        { cost: 300, effect: '-5% MP Costs' },
        { cost: 800, effect: '-15% MP Costs' },
        { cost: 2000, effect: '-30% MP Costs' }
      ]
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-12 pb-32 pt-8"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest">Academy Renovation</h2>
        <p className="text-slate-500 font-medium">Rebuild your alma mater to unlock forbidden statistical secrets.</p>
      </div>

      <div className="grid gap-8">
        {rooms.map((room) => {
          const currentLevel = player.academy?.[room.id] || 0;
          const nextLevel = room.levels[currentLevel];
          const isMax = currentLevel >= room.levels.length;

          return (
            <div key={room.id} className="glass-panel rounded-[2rem] p-8 border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-8 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center gap-8 text-center md:text-left flex-1">
                <div className="w-24 h-24 rounded-3xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-5xl shadow-inner relative">
                  {room.icon}
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black text-xs border-4 border-white shadow-lg">
                    {currentLevel}
                  </div>
                </div>
                <div>
                  <h3 className="font-black text-2xl text-slate-800 uppercase tracking-tight">{room.name}</h3>
                  <p className="text-slate-500 text-sm font-medium mt-1 max-w-md">{room.desc}</p>
                  <div className="flex gap-2 mt-4">
                    {room.levels.map((_, i) => (
                      <div key={i} className={`h-1.5 w-12 rounded-full ${i < currentLevel ? 'bg-indigo-500' : 'bg-slate-100'}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="w-full md:w-auto">
                {isMax ? (
                  <div className="bg-emerald-100 text-emerald-700 font-black px-10 py-4 rounded-2xl border border-emerald-200 uppercase tracking-widest text-xs shadow-sm text-center">
                    Maximum Rank
                  </div>
                ) : (
                  <motion.button
                    whileHover={player.gold >= nextLevel.cost ? { scale: 1.02, y: -2 } : {}}
                    whileTap={player.gold >= nextLevel.cost ? { scale: 0.98 } : {}}
                    onClick={() => upgradeRoom(room.id)}
                    disabled={player.gold < nextLevel.cost}
                    className={`w-full md:w-64 flex flex-col items-center py-4 rounded-2xl font-black uppercase transition-all shadow-lg
                      ${player.gold >= nextLevel.cost 
                        ? 'bg-slate-900 hover:bg-black text-white shadow-slate-200' 
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200 shadow-none'}`}
                  >
                    <span className="text-xs tracking-widest mb-1">Upgrade Room</span>
                    <span className="text-lg font-mono tracking-tighter">{nextLevel.cost}G</span>
                    <span className="text-[9px] mt-1 opacity-60 font-bold">{nextLevel.effect}</span>
                  </motion.button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
