import React, { useState } from 'react';
import { motion } from 'motion/react';

export const SettingsView = ({ player, setPlayer, userId, login, logout }: { player: any, setPlayer: any, userId: string | null, login: () => void, logout: () => void }) => {
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '980122') {
      setIsAdmin(true);
    } else {
      alert('Unauthorized access.');
    }
  };

  const updateStat = (key: string, value: number) => {
    setPlayer((p: any) => ({ ...p, [key]: value }));
  };

  const canGraduate = (player.stats?.bossesDefeated || 0) >= 50;

  const handleGraduate = () => {
    if (!canGraduate) return;
    if (window.confirm("Are you sure you want to Graduate? This resets your current stats and gold, but grants you permanent Doctorate prestige and power.")) {
      setPlayer((p: any) => ({
        ...p,
        hp: 100, maxHp: 100,
        mp: 50, maxMp: 50,
        gold: 0,
        skillPoints: 0,
        inventory: [],
        materials: {},
        passives: [],
        talents: [],
        stats: {
          ...p.stats,
          prestigeLevel: (p.stats.prestigeLevel || 0) + 1
        }
      }));
      alert("Congratulations, Doctor! Your academic legacy begins anew.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto space-y-12 pb-32"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest">Office of Records</h2>
        <p className="text-slate-500 font-medium text-sm">System configuration and academic certification.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Cloud Save Section */}
        <section className="glass-panel p-8 rounded-[2rem] border border-slate-200 flex flex-col gap-6 shadow-sm">
          <h3 className="text-slate-800 font-black uppercase tracking-widest flex items-center gap-2">
            <span>☁️</span> Cloud Identity
          </h3>
          <p className="text-slate-500 text-sm font-medium leading-relaxed">
            Link your scholar ID to the global network to preserve your research across dimensions.
          </p>
          
          {userId ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 p-4 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  <span className="text-emerald-700 font-black text-xs uppercase tracking-widest">Synchronized</span>
                </div>
                <button 
                  onClick={logout}
                  className="text-slate-400 hover:text-red-500 text-[10px] font-black uppercase tracking-widest transition-colors"
                >
                  Disconnect
                </button>
              </div>
            </div>
          ) : (
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={login}
              className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-slate-200"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Establish Uplink
            </motion.button>
          )}
        </section>

        {/* Graduation Section */}
        <section className="glass-panel p-8 rounded-[2rem] border border-slate-200 flex flex-col gap-6 shadow-sm relative overflow-hidden">
          <h3 className="text-slate-800 font-black uppercase tracking-widest flex items-center gap-2 relative z-10">
            <span>🎓</span> Graduation
          </h3>
          <p className="text-slate-500 text-sm font-medium leading-relaxed relative z-10">
            Ascend to a higher academic tier. Requires 50 research subjects defeated.
          </p>
          
          <motion.button
            whileHover={canGraduate ? { scale: 1.02 } : {}}
            whileTap={canGraduate ? { scale: 0.98 } : {}}
            disabled={!canGraduate}
            onClick={handleGraduate}
            className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all relative z-10
              ${canGraduate 
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-100' 
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'}`}
          >
            {canGraduate ? "Graduate to Doctorate" : `Locked (${player.stats?.bossesDefeated || 0}/50)`}
          </motion.button>

          {/* Decorative background cap */}
          <div className="absolute -bottom-4 -right-4 text-slate-100 text-9xl font-black rotate-12 pointer-events-none select-none">🎓</div>
        </section>

      </div>

      {/* Accessibility Section */}
      <section className="glass-panel p-8 rounded-[2rem] border border-slate-200 shadow-sm">
        <h3 className="text-slate-800 font-black uppercase tracking-widest mb-6 flex items-center gap-2">
          <span>👓</span> Accessibility
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-800">Tutor Mode</div>
            <div className="text-xs text-slate-500 font-medium">Disables enrage timers and increases formula readability.</div>
          </div>
          <button 
            onClick={() => setPlayer((p: any) => ({ ...p, settings: { ...p.settings, tutorMode: !p.settings?.tutorMode } }))}
            className={`w-14 h-8 rounded-full transition-colors relative ${player.settings?.tutorMode ? 'bg-indigo-600' : 'bg-slate-200'}`}
          >
            <motion.div 
              animate={{ x: player.settings?.tutorMode ? 24 : 4 }}
              className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm"
            />
          </button>
        </div>
      </section>

      {!isAdmin ? (
        <form onSubmit={handleLogin} className="max-w-sm mx-auto space-y-4">
          <div className="flex gap-2">
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Override"
              className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-800 focus:outline-none focus:border-indigo-500 transition-colors text-xs flex-1"
            />
            <button type="submit" className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-black px-4 py-2 rounded-xl uppercase tracking-widest text-[10px] transition-colors">
              Enter
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-panel border-red-200 p-8 rounded-[2rem] space-y-8 shadow-xl bg-red-50/10">
          <div className="flex items-center justify-between border-b border-red-100 pb-4">
            <h3 className="text-red-600 font-black uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">⚠️</span> Internal Admin Shell
            </h3>
            <button onClick={() => setIsAdmin(false)} className="text-slate-400 hover:text-slate-600 text-[10px] font-black uppercase tracking-widest underline">Exit Shell</button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {[
              { label: 'HP', key: 'hp' },
              { label: 'Max HP', key: 'maxHp' },
              { label: 'MP', key: 'mp' },
              { label: 'Max MP', key: 'maxMp' },
              { label: 'Gold', key: 'gold' },
              { label: 'Knowledge', key: 'skillPoints' },
            ].map(stat => (
              <div key={stat.key} className="flex flex-col gap-2">
                <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{stat.label}</label>
                <input 
                  type="number" 
                  value={player[stat.key] || 0}
                  onChange={(e) => updateStat(stat.key, parseInt(e.target.value) || 0)}
                  className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:border-red-500 font-mono text-xl transition-all shadow-inner"
                />
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-red-100 flex gap-4">
            <button 
              onClick={() => setPlayer((p: any) => ({ ...p, inventory: [...p.inventory, 'cheat'] }))}
              className="flex-1 bg-white hover:bg-red-50 border border-red-200 text-red-600 font-black py-4 rounded-2xl uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>📜</span> Materialize Cheat Scroll
            </button>
            <button 
              onClick={() => updateStat('stats', { ...player.stats, bossesDefeated: 50 })}
              className="bg-slate-900 text-white font-black px-6 rounded-2xl text-[10px] uppercase tracking-widest"
            >
              Fast Track Graduation
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
