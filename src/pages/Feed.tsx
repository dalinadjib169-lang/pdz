import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, updateDoc, doc, arrayUnion, deleteDoc, arrayRemove, limit } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { ReligiousHeader } from '../components/ReligiousHeader';
import { ChatBubble } from '../components/ChatBubble';
import { Heart, MessageCircle, Share2, MoreHorizontal, Image as ImageIcon, Send } from 'lucide-react';
import { uploadToCloudinary } from '../lib/cloudinary';
import { formatDistanceToNow } from 'date-fns';
import { arDZ } from 'date-fns/locale';
import { cn } from '../lib/utils';
import { Trash2, Edit3, X, Smile } from 'lucide-react';

export const Feed: React.FC<{ userProfile: any }> = ({ userProfile }) => {
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);
  const [commentingOn, setCommentingOn] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'posts'), 
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      },
      (error) => {
        console.error("Feed posts fetch error:", error);
      }
    );
    return () => unsubscribe();
  }, []);

  const handlePost = async () => {
    if (!newPost.trim() && !image) return;
    setIsUploading(true);
    try {
      let imageUrl = '';
      if (image) {
        imageUrl = await uploadToCloudinary(image);
      }

      await addDoc(collection(db, 'posts'), {
        content: newPost,
        imageUrl,
        authorId: auth.currentUser?.uid,
        authorName: userProfile.displayName,
        authorPhoto: userProfile.photoURL,
        authorState: userProfile.state,
        authorMaterial: userProfile.material,
        likes: [],
        comments: [],
        createdAt: serverTimestamp()
      });

      setNewPost('');
      setImage(null);
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLike = async (postId: string, currentLikes: any[]) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    const postRef = doc(db, 'posts', postId);
    const hasLiked = (currentLikes || []).some(l => typeof l === 'object' ? l.userId === userId : l === userId);

    if (hasLiked) {
      const newLikes = (currentLikes || []).filter(l => typeof l === 'object' ? l.userId !== userId : l !== userId);
      await updateDoc(postRef, { likes: newLikes });
    } else {
      await updateDoc(postRef, {
        likes: arrayUnion({ userId, emoji: '❤️', userName: userProfile.displayName })
      });
    }
  };

  const handleEmojiReact = async (postId: string, emoji: string) => {
    const userId = auth.currentUser?.uid;
    const postRef = doc(db, 'posts', postId);
    const post = posts.find(p => p.id === postId);
    const cleanedLikes = (post.likes || []).filter((l: any) => (typeof l === 'object' ? l.userId !== userId : l !== userId));
    
    await updateDoc(postRef, {
      likes: [...cleanedLikes, { userId, emoji, userName: userProfile.displayName }]
    });
    setShowEmojiPicker(null);
  };

  const handleAddComment = async (postId: string) => {
    if (!commentText.trim()) return;
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      comments: arrayUnion({
        id: Math.random().toString(36).substr(2, 9),
        userId: auth.currentUser?.uid,
        userName: userProfile.displayName,
        userPhoto: userProfile.photoURL,
        text: commentText,
        createdAt: new Date().toISOString()
      })
    });
    setCommentText('');
  };

  const handleDeletePost = async (postId: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المنشور؟')) {
      await deleteDoc(doc(db, 'posts', postId));
    }
  };

  return (
    <div className="flex-1 w-full max-w-2xl mx-auto p-4 space-y-8 mb-20">
      {/* Post Box */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex gap-4">
          <img src={userProfile.photoURL} alt="p" referrerPolicy="no-referrer" className="w-12 h-12 rounded-full border-2 border-magenta/40 p-0.5" />
          <textarea 
            placeholder="بماذا تفكر يا أستاذ؟"
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 py-2 resize-none h-16 font-medium text-lg leading-tight"
          />
        </div>
        <div className="mt-4 flex justify-between items-center border-t border-white/5 pt-4">
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-gray-400 hover:text-magenta transition-all group">
              <div className="p-2 bg-white/5 rounded-lg group-hover:bg-magenta/10 transition-colors">
                <ImageIcon size={20} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">صورة</span>
              <input type="file" className="hidden" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
            </label>
          </div>
          {image && <span className="text-[10px] text-gold font-bold truncate max-w-[150px] bg-gold/10 px-2 py-0.5 rounded">{image.name}</span>}
          <button 
            onClick={handlePost}
            disabled={isUploading || (!newPost.trim() && !image)}
            className="active-gradient hover:opacity-90 disabled:opacity-50 text-white px-8 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-xl transition-all active:scale-95"
          >
            {isUploading ? 'جاري النشر...' : 'نـشـر'}
          </button>
        </div>
      </div>

      {/* Posts List */}
      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post.id} className="glass-panel rounded-2xl overflow-hidden shadow-2xl transition-transform duration-300">
            {/* Post Header */}
            <div className="p-5 flex justify-between items-center border-b border-white/5">
              <div className="flex gap-3 items-center">
                <img src={post.authorPhoto} alt="p" referrerPolicy="no-referrer" className="w-10 h-10 rounded-full border border-white/10" />
                <div>
                  <h4 className="font-black text-sm text-white tracking-tight uppercase">{post.authorName}</h4>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="text-[9px] font-bold text-magenta uppercase tracking-tighter bg-magenta/10 px-1 rounded">{post.authorMaterial}</span>
                    <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                    <span className="text-[9px] font-medium text-gray-500">
                      {post.createdAt?.seconds ? formatDistanceToNow(post.createdAt.seconds * 1000, { addSuffix: true, locale: arDZ }) : 'الآن'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {post.authorId === auth.currentUser?.uid && (
                    <button onClick={() => handleDeletePost(post.id)} className="text-gray-600 hover:text-red-500 transition-colors p-2">
                        <Trash2 size={18} />
                    </button>
                )}
                <button className="text-gray-600 hover:text-white transition-colors p-2"><MoreHorizontal size={20} /></button>
              </div>
            </div>

            {/* Content */}
            <div className="px-6 py-6">
              <p className="text-base text-gray-100 font-medium whitespace-pre-wrap leading-snug">{post.content}</p>
            </div>
            {post.imageUrl && (
              <div className="w-full bg-black/40 flex justify-center border-y border-white/5">
                <img src={post.imageUrl} alt="post" className="max-h-[500px] w-full object-contain" referrerPolicy="no-referrer" />
              </div>
            )}

            {/* Stats */}
            <div className="px-6 py-3 flex justify-between items-center text-[10px] text-gray-500 border-b border-white/5 bg-white/[0.01]">
                <div className="flex items-center gap-2">
                    <div className="flex -space-x-1.5">
                        {Array.from(new Set((post.likes || []).map((l: any) => l.emoji))).slice(0, 3).map((e: any, i) => (
                            <span key={i} className="w-5 h-5 rounded-full bg-magenta/10 border border-brand-black flex items-center justify-center text-[10px]">{e}</span>
                        ))}
                    </div>
                    <span className="font-bold">{(post.likes || []).length} تفاعل</span>
                </div>
                <button onClick={() => setCommentingOn(commentingOn === post.id ? null : post.id)} className="hover:underline font-bold">
                    {(post.comments || []).length} تعليق
                </button>
            </div>

            {/* Actions */}
            <div className="px-1 py-1 flex justify-around items-center">
              <div className="relative flex-1">
                <motion.button 
                    onContextMenu={(e) => { e.preventDefault(); setShowEmojiPicker(post.id); }}
                    onClick={() => handleLike(post.id, post.likes || [])}
                    className={cn(
                        "w-full flex items-center justify-center gap-2 p-3 text-[11px] font-black uppercase tracking-widest transition-all hover:bg-white/5 rounded-xl",
                        (post.likes || []).some((l: any) => l.userId === auth.currentUser?.uid) ? "text-magenta" : "text-gray-500"
                    )}
                >
                    <Heart size={20} fill={(post.likes || []).some((l: any) => l.userId === auth.currentUser?.uid) ? "currentColor" : "none"} />
                    <span>تفاعل</span>
                </motion.button>
                <AnimatePresence>
                    {showEmojiPicker === post.id && (
                        <motion.div 
                            initial={{ y: 0, opacity: 0, scale: 0.5 }}
                            animate={{ y: -50, opacity: 1, scale: 1 }}
                            exit={{ y: 0, opacity: 0, scale: 0.5 }}
                            className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 bg-brand-black border border-magenta rounded-full p-2 flex gap-3 shadow-[0_0_30px_rgba(190,24,93,0.4)] z-[50]"
                        >
                            {['❤️', '😂', '😮', '😢', '🔥', '👏'].map(e => (
                                <button key={e} onClick={() => handleEmojiReact(post.id, e)} className="text-xl hover:scale-150 transition-transform">
                                    {e}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
              </div>
              
              <button 
                onClick={() => setCommentingOn(commentingOn === post.id ? null : post.id)}
                className="flex-1 flex items-center justify-center gap-2 text-gray-500 p-3 text-[11px] font-black uppercase tracking-widest hover:bg-white/5 rounded-xl transition-all"
              >
                <MessageCircle size={20} />
                <span>تعليق</span>
              </button>
              
              <button className="flex-1 flex items-center justify-center gap-2 text-gray-500 p-3 text-[11px] font-black uppercase tracking-widest hover:bg-white/5 rounded-xl transition-all">
                <Share2 size={20} />
                <span>مشاركة</span>
              </button>
            </div>

            {/* Comment Section */}
            <AnimatePresence>
                {commentingOn === post.id && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/5 bg-black/20 overflow-hidden"
                    >
                        <div className="p-4 space-y-4">
                            <div className="flex gap-3">
                                <img src={userProfile.photoURL} alt="u" className="w-8 h-8 rounded-full border border-magenta" />
                                <div className="flex-1 relative">
                                    <textarea 
                                        autoFocus
                                        placeholder="اكتب تعليقك..."
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleAddComment(post.id))}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-magenta resize-none h-20"
                                    />
                                    <button 
                                        onClick={() => handleAddComment(post.id)}
                                        className="absolute left-2 bottom-2 p-1.5 bg-magenta rounded-lg text-white hover:scale-110 transition-transform"
                                    >
                                        <Send size={14} />
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-4 pt-2">
                                {(post.comments || []).map((c: any) => (
                                    <div key={c.id} className="flex gap-3">
                                        <img src={c.userPhoto} alt="u" className="w-7 h-7 rounded-full border border-white/10" />
                                        <div className="flex-1">
                                            <div className="bg-white/5 rounded-2xl px-3 py-2">
                                                <h5 className="text-[10px] font-black text-magenta">{c.userName}</h5>
                                                <p className="text-[11px] text-gray-200 mt-1 font-medium">{c.text}</p>
                                            </div>
                                            <div className="flex gap-4 mt-1 px-2">
                                                <button className="text-[9px] text-gray-500 font-bold hover:text-white transition-colors">رد</button>
                                                <button className="text-[9px] text-gray-500 font-bold hover:text-white transition-colors">أعجبني</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};
