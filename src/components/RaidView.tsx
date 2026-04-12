import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

export const RaidView = ({ startRaid, userId, key }: { startRaid: (raidId: string) => void, userId: string | null, key?: string }) => {
  const [raids, setRaids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'raids'), where('status', '==', 'waiting'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const raidList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRaids(raidList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching raids:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const createRaid = async () => {
    if (!userId) return;
    const raidId = `raid_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newRaid = {
      id: raidId,
      status: 'waiting',
      players: [{
        uid: userId,
        displayName: auth.currentUser?.displayName || 'Player 1',
        hp: 100,
        maxHp: 100
      }],
      bossHp: 5000,
      maxBossHp: 5000,
      combo: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      await setDoc(doc(db, 'raids', raidId), newRaid);
      startRaid(raidId);
    } catch (error) {
      console.error("Error creating raid:", error);
    }
  };

  const joinRaid = async (raid: any) => {
    if (!userId) return;
    if (raid.players.find((p: any) => p.uid === userId)) {
      // Already in raid
      startRaid(raid.id);
      return;
    }

    if (raid.players.length >= 2) return;

    try {
      await updateDoc(doc(db, 'raids', raid.id), {
        players: [...raid.players, {
          uid: userId,
          displayName: auth.currentUser?.displayName || 'Player 2',
          hp: 100,
          maxHp: 100
        }],
        status: 'active',
        updatedAt: serverTimestamp()
      });
      startRaid(raid.id);
    } catch (error) {
      console.error("Error joining raid:", error);
    }
  };

  if (!userId) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-4">
        <h2 className="text-3xl font-black text-red-500 uppercase tracking-widest">Co-op Raids</h2>
        <p className="text-slate-400">You must log in via Settings to access multiplayer features.</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto space-y-8 pb-8"
    >
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-400 to-red-900 uppercase tracking-widest drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]">
          Co-op Raids
        </h2>
        <p className="text-red-300 max-w-2xl mx-auto text-lg">
          Team up with another Slayer to defeat massive bosses. Shared HP, synchronized combos.
        </p>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={createRaid}
          className="bg-red-900 hover:bg-red-800 border-2 border-red-500 text-white font-black text-xl py-4 px-8 rounded-2xl uppercase tracking-widest shadow-[0_0_30px_rgba(220,38,38,0.4)] transition-all hover:scale-105"
        >
          Create Raid Lobby
        </button>
      </div>

      <div className="space-y-4 mt-8">
        <h3 className="text-2xl font-bold text-white uppercase tracking-widest border-b border-red-900/50 pb-2">Available Lobbies</h3>
        {loading ? (
          <p className="text-slate-400">Loading...</p>
        ) : raids.length === 0 ? (
          <p className="text-slate-400 italic">No active lobbies. Create one to start!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {raids.map(raid => (
              <div key={raid.id} className="bg-slate-900 border border-red-900/50 p-6 rounded-2xl flex justify-between items-center shadow-xl">
                <div>
                  <h4 className="text-white font-bold text-lg">{raid.players[0].displayName}'s Raid</h4>
                  <p className="text-slate-400 text-sm">Players: {raid.players.length}/2</p>
                </div>
                <button 
                  onClick={() => joinRaid(raid)}
                  className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded-lg uppercase tracking-widest transition-colors"
                >
                  Join
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
