import React, { useState } from 'react';
import { motion } from 'motion/react';

export const SettingsView = ({ player, setPlayer, userId, login, logout, key }: { player: any, setPlayer: any, userId: string | null, login: () => void, logout: () => void, key?: string }) => {
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '980122') {
      setIsAdmin(true);
    } else {
      alert('Incorrect password');
    }
  };

  const updateStat = (key: string, value: number) => {
    setPlayer((p: any) => ({ ...p, [key]: value }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto space-y-8 pb-8"
    >
      <div className="text-center">
        <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-2">Settings</h2>
        <p className="text-slate-400 text-sm">System configuration and admin overrides.</p>
      </div>

      {/* Cloud Save Section */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl flex flex-col gap-4 shadow-xl">
        <h3 className="text-white font-bold uppercase tracking-widest flex items-center gap-2">
          <span>☁️</span> Cloud Save & Multiplayer
        </h3>
        <p className="text-slate-400 text-sm">
          Log in with Google to save your progress to the cloud and prepare for upcoming multiplayer features.
        </p>
        
        {userId ? (
          <div className="flex items-center justify-between bg-slate-950 p-4 rounded-lg border border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-400 font-mono text-sm">Connected</span>
            </div>
            <button 
              onClick={logout}
              className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded text-sm font-bold uppercase tracking-wider transition-colors"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button 
            onClick={login}
            className="w-full bg-white hover:bg-gray-100 text-black font-bold py-3 rounded-lg flex items-center justify-center gap-3 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Sign in with Google
          </button>
        )}
      </div>

      {!isAdmin ? (
        <form onSubmit={handleLogin} className="bg-slate-900 border border-slate-800 p-8 rounded-2xl flex flex-col gap-4 max-w-sm mx-auto shadow-xl">
          <h3 className="text-white font-bold uppercase tracking-widest text-center mb-2">Admin Access</h3>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Admin Password"
            className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors text-center tracking-widest"
          />
          <button type="submit" className="bg-pink-600 hover:bg-pink-500 text-white font-bold py-3 rounded-lg uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(236,72,153,0.4)]">
            Login
          </button>
        </form>
      ) : (
        <div className="bg-slate-900 border border-red-900/50 p-8 rounded-2xl space-y-6 shadow-[0_0_30px_rgba(220,38,38,0.1)]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-red-500 font-black uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">⚠️</span> God Mode Enabled
            </h3>
            <button onClick={() => setIsAdmin(false)} className="text-slate-500 hover:text-white text-sm underline font-bold uppercase tracking-wider">Logout</button>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            {[
              { label: 'HP', key: 'hp' },
              { label: 'Max HP', key: 'maxHp' },
              { label: 'MP', key: 'mp' },
              { label: 'Max MP', key: 'maxMp' },
              { label: 'Gold', key: 'gold' },
              { label: 'Skill Points', key: 'skillPoints' },
            ].map(stat => (
              <div key={stat.key} className="flex flex-col gap-2">
                <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">{stat.label}</label>
                <input 
                  type="number" 
                  value={player[stat.key] || 0}
                  onChange={(e) => updateStat(stat.key, parseInt(e.target.value) || 0)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500 font-mono text-lg transition-colors"
                />
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-slate-800">
            <button 
              onClick={() => setPlayer((p: any) => ({ ...p, inventory: [...p.inventory, 'cheat'] }))}
              className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold py-4 rounded-lg uppercase tracking-widest text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>📜</span> Give "Show Me How" Cheat Item
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
