import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, PhoneOff, User, Bell } from 'lucide-react';

export const CallManager: React.FC<{ user: any }> = ({ user }) => {
  const [activeCall, setActiveCall] = useState<any>(null);
  const [callerProfile, setCallerProfile] = useState<any>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'calls'),
      where('to', '==', user.uid),
      where('status', '==', 'ringing')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const callData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
        setActiveCall(callData);
        
        // Fetch caller profile
        onSnapshot(doc(db, 'users', (callData as any).from), (uDoc) => {
          setCallerProfile(uDoc.data());
        }, (error) => {
          console.error("Caller Profile Listener Error:", error);
        });
        
        // Play ringtone (placeholder sound)
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/1359/1359-preview.mp3');
        audio.loop = true;
        audio.play().catch(() => console.log("Audio play blocked by browser"));
        
        (window as any)._ringtone = audio;
      } else {
        if ((window as any)._ringtone) {
            (window as any)._ringtone.pause();
            (window as any)._ringtone = null;
        }
        setActiveCall(null);
        setCallerProfile(null);
      }
    }, (error) => {
      console.error("Call Collection Listener Error:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAccept = async () => {
    if (!activeCall) return;
    await updateDoc(doc(db, 'calls', activeCall.id), {
      status: 'active'
    });
  };

  const handleDecline = async () => {
    if (!activeCall) return;
    await updateDoc(doc(db, 'calls', activeCall.id), {
      status: 'ended'
    });
    // Missed call logic could go here
  };

  return (
    <AnimatePresence>
      {activeCall && (
        <motion.div 
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 20, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] w-[90%] max-w-sm"
        >
          <div className="glass-panel p-6 rounded-[40px] shadow-[0_0_100px_rgba(190,24,93,0.4)] border-magenta/40 flex flex-col items-center gap-6">
            <div className="relative">
                <motion.div 
                    animate={{ scale: [1, 1.2, 1] }} 
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 bg-magenta/20 rounded-full" 
                />
                <img src={callerProfile?.photoURL} alt="c" className="w-24 h-24 rounded-full border-4 border-magenta relative z-10 p-1" />
            </div>
            
            <div className="text-center">
                <h3 className="text-xl font-bold text-white mb-1">{callerProfile?.displayName}</h3>
                <p className="text-xs text-magenta font-black uppercase tracking-widest animate-pulse">مكالمة واردة الآن...</p>
            </div>

            <div className="flex gap-10">
                <button 
                    onClick={handleDecline}
                    className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-all"
                >
                    <PhoneOff size={28} />
                </button>
                <button 
                    onClick={handleAccept}
                    className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-all"
                >
                    <Phone size={28} />
                </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
