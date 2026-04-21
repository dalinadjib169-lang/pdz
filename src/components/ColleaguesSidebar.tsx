import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, where, addDoc, serverTimestamp, setDoc, doc, getDoc, updateDoc, arrayUnion, limit } from 'firebase/firestore';
import { X, UserPlus, MessageCircle, MapPin, GraduationCap, BookOpen, UserCheck, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface ColleaguesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  onSelectRecipient: (recipient: any) => void;
}

export const ColleaguesSidebar: React.FC<ColleaguesSidebarProps> = ({ isOpen, onClose, currentUser, onSelectRecipient }) => {
  const [colleagues, setColleagues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;

    const q = query(collection(db, 'users'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersList = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter((u: any) => u.uid !== currentUser.uid);

      setColleagues(usersList);
      setLoading(false);
    }, (error) => {
      console.error("Colleagues Sidebar Listener Error:", error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const sendFriendRequest = async (toUid: string) => {
    if (!currentUser || requestingId) return;
    setRequestingId(toUid);
    try {
      await addDoc(collection(db, 'friendRequests'), {
        from: currentUser.uid,
        to: toUid,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      
      // Also update target user's pendingRequests
      await updateDoc(doc(db, 'users', toUid), {
        pendingRequests: arrayUnion(currentUser.uid)
      });
    } catch (error) {
      console.error("FR error:", error);
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[250] backdrop-blur-sm" 
            onClick={onClose} 
          />
          
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-80 bg-brand-black border-l border-brand-purple z-[251] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-black text-white tracking-widest uppercase">الزملاء</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loading ? (
                <div className="flex justify-center py-10">
                  <div className="w-8 h-8 border-2 border-magenta border-t-transparent rounded-full animate-spin" />
                </div>
              ) : colleagues.length === 0 ? (
                <div className="text-center py-10">
                  <UserPlus className="mx-auto text-gray-700 mb-2" size={40} />
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">لا يوجد زملاء مسجلين حالياً</p>
                </div>
              ) : (
                colleagues.map((colleague) => {
                  const isMatch = colleague.state === currentUser.state && colleague.material === currentUser.material;
                  const isFriend = currentUser.friends?.includes(colleague.uid);
                  const hasSentRequest = colleague.pendingRequests?.includes(currentUser.uid);

                  return (
                    <motion.div
                      key={colleague.id}
                      whileHover={{ scale: 1.01 }}
                      className={cn(
                        "glass-panel p-4 rounded-2xl group transition-all relative overflow-hidden",
                        isMatch ? "border-brand-magenta/30 bg-magenta/5 shadow-[0_0_20px_rgba(190,24,93,0.1)]" : ""
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <img 
                          src={colleague.photoURL} 
                          alt="p" 
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full border-2 border-white/10" 
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-black text-white truncate">{colleague.displayName}</h4>
                          <span className="text-[8px] font-bold text-magenta uppercase tracking-tighter">{colleague.material}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                            {!isFriend && !hasSentRequest && (
                                <button 
                                    onClick={() => sendFriendRequest(colleague.uid)}
                                    disabled={requestingId === colleague.uid}
                                    className="p-2 bg-white/5 hover:bg-magenta text-white rounded-lg transition-all"
                                >
                                    <UserPlus size={16} />
                                </button>
                            )}
                            {hasSentRequest && <Clock size={16} className="text-gold" />}
                            {isFriend && <UserCheck size={16} className="text-green-500" />}
                            
                            <button 
                                onClick={() => {
                                    onSelectRecipient(colleague);
                                    onClose();
                                }}
                                className="p-2 bg-magenta rounded-lg text-white hover:scale-110 transition-transform"
                            >
                                <MessageCircle size={16} />
                            </button>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-4 text-[9px] text-gray-500 border-t border-white/5 pt-2">
                        <div className="flex items-center gap-1">
                          <MapPin size={10} className="text-magenta" />
                          <span>{colleague.state}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <GraduationCap size={10} className="text-gold" />
                          <span>{colleague.level}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
