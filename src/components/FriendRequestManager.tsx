import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, arrayUnion, deleteDoc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { UserCheck, UserX, UserPlus, Bell } from 'lucide-react';

export const FriendRequestManager: React.FC<{ currentUser: any }> = ({ currentUser }) => {
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);

  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'friendRequests'),
      where('to', '==', currentUser.uid),
      where('status', '==', 'pending')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const requests = [];
      for (const d of snapshot.docs) {
        const data = d.data();
        const userDoc = await getDoc(doc(db, 'users', data.from));
        requests.push({ id: d.id, ...data, fromUser: userDoc.data() });
      }
      setIncomingRequests(requests);
    }, (error) => {
      console.error("Friend Request Listener Error:", error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleAccept = async (request: any) => {
    // 1. Update request status
    await updateDoc(doc(db, 'friendRequests', request.id), { status: 'accepted' });
    
    // 2. Update both users' friends lists
    await updateDoc(doc(db, 'users', currentUser.uid), {
      friends: arrayUnion(request.from),
      pendingRequests: filterPending(currentUser.pendingRequests, request.from)
    });
    
    await updateDoc(doc(db, 'users', request.from), {
      friends: arrayUnion(currentUser.uid)
    });
    
    // Play sound
    new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3').play();
  };

  const filterPending = (list: any[], uid: string) => {
    return (list || []).filter(id => id !== uid);
  };

  const handleDecline = async (requestId: string) => {
    await deleteDoc(doc(db, 'friendRequests', requestId));
  };

  return (
    <div className="fixed top-20 right-5 z-[200] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {incomingRequests.map((request) => (
          <motion.div
            key={request.id}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="pointer-events-auto glass-panel p-4 rounded-2xl border-magenta shadow-xl w-72"
          >
            <div className="flex items-center gap-3">
              <img src={request.fromUser?.photoURL} alt="p" className="w-10 h-10 rounded-full border-2 border-magenta" />
              <div className="flex-1">
                <p className="text-[10px] text-white font-bold">{request.fromUser?.displayName}</p>
                <p className="text-[8px] text-gray-400">يريد أن يكون زميلاً لك</p>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button 
                onClick={() => handleAccept(request)}
                className="flex-1 py-1.5 bg-magenta text-white text-[10px] font-black rounded-lg flex items-center justify-center gap-1"
              >
                <UserCheck size={14} /> قبول
              </button>
              <button 
                onClick={() => handleDecline(request.id)}
                className="flex-1 py-1.5 bg-white/5 text-gray-400 text-[10px] font-black rounded-lg flex items-center justify-center gap-1"
              >
                <UserX size={14} /> رفض
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
