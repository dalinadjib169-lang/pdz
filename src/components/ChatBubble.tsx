import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Image as ImageIcon, Mic, Phone, Check, CheckCheck, Loader2, ArrowRight, User, Users } from 'lucide-react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, setDoc, doc, updateDoc, getDocs, where, limit, arrayUnion } from 'firebase/firestore';
import { cn } from '../lib/utils';
import { uploadToCloudinary } from '../lib/cloudinary';

interface ChatBubbleProps {
  user: any;
  recipient?: any;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ user, recipient: initialRecipient }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<'friends' | 'chat'>('friends');
  const [recipient, setRecipient] = useState<any>(initialRecipient);
  const [friends, setFriends] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const eyesRef = useRef<HTMLDivElement>(null);

  // Sync initial recipient
  useEffect(() => {
    if (initialRecipient) {
      setRecipient(initialRecipient);
      setView('chat');
    }
  }, [initialRecipient]);

  // Fetch Friends with presence
  useEffect(() => {
    if (!user?.friends || user.friends.length === 0) {
      setFriends([]);
      return;
    }

    const q = query(collection(db, 'users'), where('uid', 'in', user.friends));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFriends(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [user]);

  // Initialize or fetch Chat ID
  useEffect(() => {
    if (!user || !recipient) return;
    
    const ids = [user.uid, recipient.uid].sort();
    const id = ids.join('_');
    setChatId(id);

    const createChatIfNotExists = async () => {
      const chatRef = doc(db, 'chats', id);
      await setDoc(chatRef, {
        participants: ids,
        updatedAt: serverTimestamp()
      }, { merge: true });
    };
    createChatIfNotExists();
  }, [user, recipient]);

  // Messages listener
  useEffect(() => {
    if (!chatId) return;

    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setMessages(msgs);
      
      // Mark as read
      msgs.forEach(async (m: any) => {
        if (m.senderId !== user.uid && !m.readBy?.includes(user.uid)) {
          await updateDoc(doc(db, 'chats', chatId, 'messages', m.id), {
            readBy: arrayUnion(user.uid)
          });
        }
      });
    }, (error) => {
      console.error("Chat Messages Listener Error:", error);
    });

    return () => unsubscribe();
  }, [chatId, user]);

  // Typing indicator listener
  useEffect(() => {
    if (!chatId || !recipient) return;

    const unsubscribe = onSnapshot(doc(db, 'chats', chatId), (doc) => {
      const data = doc.data();
      if (data?.typing?.[recipient.uid]) {
        setIsTyping(true);
      } else {
        setIsTyping(false);
      }
    }, (error) => {
      console.error("Chat Status Listener Error:", error);
    });

    return () => unsubscribe();
  }, [chatId, recipient]);

  // Handle typing status
  useEffect(() => {
    if (!chatId || !user) return;
    
    const setTyping = async (isT: boolean) => {
      await updateDoc(doc(db, 'chats', chatId), {
        [`typing.${user.uid}`]: isT
      });
    };

    if (input) {
      setTyping(true);
    } else {
      setTyping(false);
    }

    const timer = setTimeout(() => setTyping(false), 3000);
    return () => clearTimeout(timer);
  }, [input, chatId, user]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || !chatId || isSending) return;
    
    setIsSending(true);
    const text = input;
    setInput('');

    try {
      console.log("Attempting to add message to Firestore...");
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        text,
        senderId: user.uid,
        createdAt: serverTimestamp(),
        readBy: [user.uid]
      });
      console.log("Message added. Updating chat meta...");

      await updateDoc(doc(db, 'chats', chatId), {
        lastMessage: text,
        updatedAt: serverTimestamp()
      });
      console.log("Chat meta updated.");
    } catch (error: any) {
      console.error("Msg send error details:", error);
      if (error.code === 'permission-denied') {
          console.warn("Check if your UID is in the participants list and firestore.rules allow subcollection writes.");
      }
    } finally {
      setIsSending(false);
    }
  };

  // Eye movement logic
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!eyesRef.current) return;
      const eyes = eyesRef.current.querySelectorAll('.eye');
      eyes.forEach((eye) => {
        const rect = eye.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const rad = Math.atan2(e.pageY - y, e.pageX - x);
        const rot = (rad * (180 / Math.PI) * -1) + 180;
        (eye as HTMLElement).style.transform = `rotate(${rot}deg) translateX(2px)`;
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleStartCall = async () => {
    if (!chatId || !user || !recipient) return;
    
    try {
      await addDoc(collection(db, 'calls'), {
        from: user.uid,
        to: recipient.uid,
        status: 'ringing',
        createdAt: serverTimestamp()
      });
      // Ringing sound on caller side too?
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/1359/1359-preview.mp3');
      audio.play();
    } catch (error) {
      console.error("Call error:", error);
    }
  };

  return (
    <>
      <motion.div
        drag
        dragMomentum={false}
        initial={{ x: 0, y: 0 }}
        whileDrag={{ scale: 1.1 }}
        style={{ position: 'fixed', bottom: 80, right: 20, zIndex: 100 }}
        className="flex flex-col items-end gap-3"
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.8, y: 50, filter: 'blur(10px)' }}
              transition={{ type: 'spring', damping: 20, stiffness: 200 }}
              className="w-[300px] sm:w-[350px] h-[500px] bg-brand-black/95 backdrop-blur-2xl border border-brand-purple/50 rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_40px_rgba(190,24,93,0.2)] flex flex-col overflow-hidden mb-4"
              dir="rtl"
            >
              {view === 'friends' ? (
                <>
                  {/* Friends List Header */}
                  <div className="p-5 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-magenta/20 to-transparent">
                    <div className="flex items-center gap-2">
                      <Users className="text-magenta" size={20} />
                      <h3 className="text-white font-black text-xs uppercase tracking-widest">زملائي</h3>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full text-gray-500 transition-colors">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                    {friends.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center px-6 opacity-30">
                        <MessageSquare size={48} className="mb-4" />
                        <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed">ابدأ بإضافة زملاء جدد من القائمة الجانبية للتفاعل معهم</p>
                      </div>
                    ) : (
                      friends.map((friend) => (
                        <motion.div
                          key={friend.uid}
                          whileHover={{ x: -4, backgroundColor: 'rgba(255,255,255,0.03)' }}
                          onClick={() => {
                            setRecipient(friend);
                            setView('chat');
                          }}
                          className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all border border-transparent hover:border-white/5"
                        >
                          <div className="relative">
                            <img src={friend.photoURL} alt="p" className="w-10 h-10 rounded-full border-2 border-magenta/30" />
                            <div className={cn(
                              "absolute bottom-0 right-0 w-3 h-3 border-2 border-brand-black rounded-full",
                              friend.isOnline ? "bg-green-500 shadow-[0_0_8px_#22c55e]" : "bg-red-500"
                            )} />
                          </div>
                          <div className="flex-1 min-w-0 text-right">
                            <h4 className="text-white font-bold text-[11px] truncate">{friend.displayName}</h4>
                            <p className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter">{friend.material} | {friend.state}</p>
                          </div>
                          <motion.div whileHover={{ scale: 1.2 }}>
                            <ArrowRight size={14} className="text-gray-700" />
                          </motion.div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-white/5 bg-gradient-to-r from-magenta/20 to-transparent flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setView('friends')} className="p-1.5 hover:bg-white/10 rounded-full text-gray-400 transition-colors">
                        <ArrowRight size={20} className="rotate-180" />
                      </button>
                      <div className="relative">
                        <img src={recipient?.photoURL} alt="r" referrerPolicy="no-referrer" className="w-9 h-9 rounded-full border-2 border-magenta p-0.5" />
                        <div className={cn(
                          "absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-brand-black rounded-full",
                          recipient?.isOnline ? "bg-green-500" : "bg-red-500"
                        )} />
                      </div>
                      <div className="text-right">
                        <h3 className="text-white font-black text-[10px] uppercase tracking-tighter truncate w-32">{recipient?.displayName}</h3>
                        <p className="text-[7px] text-magenta font-bold uppercase">{recipient?.material} | {recipient?.isOnline ? 'متصل الآن' : 'غير متصل'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={handleStartCall}
                        className="p-1.5 hover:bg-magenta/20 rounded-full text-magenta transition-colors"
                      >
                        <Phone size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-black/30 backdrop-blur-sm">
                    {messages.map((m) => (
                      <div key={m.id} className={cn("flex flex-col max-w-[85%]", m.senderId === user.uid ? "mr-auto items-end" : "ml-auto items-start")}>
                        <div className={cn(
                          "px-4 py-2.5 rounded-2xl text-[11px] font-medium leading-relaxed shadow-lg",
                          m.senderId === user.uid 
                            ? "active-gradient text-white rounded-tr-none" 
                            : "bg-white/5 text-gray-100 border border-white/10 rounded-tl-none"
                        )}>
                          {m.text}
                        </div>
                        <div className="flex items-center gap-1 mt-1 px-1">
                          <span className="text-[7px] text-gray-500 uppercase font-black tracking-widest opacity-60">
                            {m.createdAt?.seconds ? new Date(m.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                          </span>
                          {m.senderId === user.uid && (
                            m.readBy?.length > 1 ? <CheckCheck size={10} className="text-magenta" /> : <Check size={10} className="text-gray-600" />
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Typing Indicator */}
                  {isTyping && (
                      <div className="px-5 py-1 flex items-center gap-2 bg-black/20">
                          <div className="flex gap-1">
                              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 bg-magenta rounded-full" />
                              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 bg-magenta rounded-full" />
                              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 bg-magenta rounded-full" />
                          </div>
                          <span className="text-[9px] text-magenta/70 font-bold italic">زميلك يكتب...</span>
                      </div>
                  )}

                  {/* Footer */}
                  <div className="p-4 border-t border-white/5 bg-brand-black/80 flex items-center gap-3">
                    <button className="text-gray-500 hover:text-magenta transition-all hover:scale-110"><ImageIcon size={20} /></button>
                    <div className="flex-1 relative">
                      <input 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="اكتب رسالتك..." 
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-[11px] text-white placeholder-gray-600 focus:outline-none focus:border-magenta/50 transition-all font-bold"
                      />
                    </div>
                    <button 
                      onClick={handleSendMessage}
                      disabled={!input.trim() || isSending}
                      className="w-10 h-10 active-gradient rounded-xl flex items-center justify-center text-white shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                    >
                      {isSending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} className="rotate-0" />}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 400, damping: 10 }}
          className="relative group cursor-grab active:cursor-grabbing"
        >
          <div 
            onClick={() => {
              setIsOpen(!isOpen);
              if (!isOpen && !recipient) setView('friends');
            }}
            className={cn(
              "w-16 h-16 rounded-[22px] shadow-[0_10px_30px_rgba(0,0,0,0.5),0_0_20px_rgba(190,24,93,0.3)] border-2 flex flex-col items-center justify-center overflow-hidden transition-all duration-300",
              recipient ? "border-magenta/60 scale-100" : "bg-brand-black border-brand-purple/50"
            )}
          >
            {recipient?.photoURL ? (
              <img 
                src={recipient.photoURL} 
                alt="p" 
                referrerPolicy="no-referrer" 
                className="w-full h-full object-cover" 
              />
            ) : (
              <div className="text-white relative w-full h-full flex items-center justify-center bg-gradient-to-br from-magenta/20 to-purple-900/20">
                <div className="bubble-eyes flex gap-2" ref={eyesRef}>
                  <div className="eye w-3 h-3 bg-white rounded-full flex items-center justify-center relative shadow-[0_0_10px_rgba(255,255,255,0.4)]">
                    <div className="w-1.5 h-1.5 bg-black rounded-full" />
                  </div>
                  <div className="eye w-3 h-3 bg-white rounded-full flex items-center justify-center relative shadow-[0_0_10px_rgba(255,255,255,0.4)]">
                    <div className="w-1.5 h-1.5 bg-black rounded-full" />
                  </div>
                </div>
                {!isOpen && (
                   <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                     <MessageSquare className="text-magenta/30" size={32} />
                   </div>
                )}
              </div>
            )}
          </div>
          {friends.length > 0 && !isOpen && (
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 text-white flex items-center justify-center rounded-lg text-[9px] font-black border-2 border-brand-black shadow-lg">
              {friends.filter(f => f.isOnline).length}
            </div>
          )}
        </motion.div>
      </motion.div>
    </>
  );
};
