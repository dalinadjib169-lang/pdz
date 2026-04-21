import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, getDoc, limit, orderBy } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Heart, MessageCircle, UserPlus } from 'lucide-react';

export const NotificationManager: React.FC<{ user: any }> = ({ user }) => {
  const [lastNotificationTime, setLastNotificationTime] = useState(Date.now());

  useEffect(() => {
    if (!user) return;

    // Listen to posts where the user is the author
    const q = query(
      collection(db, 'posts'),
      where('authorId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'modified') {
          const post = change.doc.data();
          const lastLike = (post.likes || []).slice(-1)[0];
          const lastComment = (post.comments || []).slice(-1)[0];

          // Simple logic to trigger notification sound/UI if new interaction detected
          if (lastLike && lastLike.userId !== user.uid) {
            playNotify();
          }
           if (lastComment && lastComment.userId !== user.uid) {
            playNotify();
          }
        }
      });
    }, (error) => {
      console.error("Notification Manager Listener Error:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const playNotify = () => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
    audio.play().catch(() => {});
  };

  return null; // This is a background logic component
};
