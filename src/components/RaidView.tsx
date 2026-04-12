import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

export const RaidView = ({ startRaid, userId }: { startRaid: (raidId: string) => void, userId: string | null }) => {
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
        displayName: auth.currentUser?.displayName || 'Scholar 1',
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
      startRaid(raid.id);
      return;
    }

    if (raid.players.length >= 2) return;

    try {
      await updateDoc(doc(db, 'raids', raid.id), {
        players: [...raid.players, {
          uid: userId,
          displayName: auth.currentUser?.displayName || 'Scholar 2',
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
      <div className="flex flex-col items-center justify-center h-full text-center space-y-6 p-8">
        <div className="text-6xl">👥</div>
        <h2 className="text-4xl font-black text-slate-800 uppercase tracking-widest">Collaborative Research</h2>
        <p className="text-slate-500 font-medium max-w-md">You must establish a cloud uplink in Settings to participate in peer-reviewed raids.</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-12 pb-32 pt-8"
    >
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-600 to-red-900 uppercase tracking-widest drop-shadow-sm">
          Co-op Peer Review
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg font-medium">
          Team up with another Scholar to tackle massive anomalous subjects. Shared HP, synchronized synergy.
        </p>
      </div>

      <div className="flex justify-center">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={createRaid}
          className="bg-red-600 hover:bg-red-500 text-white font-black text-xl py-5 px-12 rounded-3xl uppercase tracking-widest shadow-xl shadow-red-100 transition-all border-b-4 border-red-800 active:border-b-0 active:translate-y-1"
        >
          Initialize Lobby
        </motion.button>
      </div>

      <div className="space-y-6 mt-12">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
          <span className="w-2 h-2 rounded-full bg-red-500" /> Active Research Grants
        </h3>
        
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : raids.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
            <p className="text-slate-400 font-medium italic">No active lobbies. Initialize one to start your research!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {raids.map(raid => (
              <div key={raid.id} className="glass-panel border border-slate-200 p-6 rounded-[2rem] flex justify-between items-center shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center text-2xl group-hover:bg-red-100 transition-colors">🧬</div>
                  <div>
                    <h4 className="text-slate-800 font-black uppercase tracking-tight">{raid.players[0].displayName}'s Study</h4>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Personnel: {raid.players.length}/2</p>
                  </div>
                </div>
                <button 
                  onClick={() => joinRaid(raid)}
                  className="bg-slate-900 hover:bg-black text-white font-black py-3 px-8 rounded-2xl uppercase tracking-widest text-xs transition-all shadow-lg shadow-slate-200"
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
