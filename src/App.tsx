import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { LoadingScreen } from './components/LoadingScreen';
import { Menu, Bell, Users, Home, FileText, Camera, GraduationCap } from 'lucide-react';
import { cn } from './lib/utils';
import { motion } from 'motion/react';

// Lazy load heavy components
const Auth = lazy(() => import('./pages/Auth').then(m => ({ default: m.Auth })));
const Feed = lazy(() => import('./pages/Feed').then(m => ({ default: m.Feed })));
const FichePro = lazy(() => import('./pages/FichePro').then(m => ({ default: m.FichePro })));
const SmartCorrector = lazy(() => import('./pages/SmartCorrector').then(m => ({ default: m.SmartCorrector })));
const Exams = lazy(() => import('./pages/Exams').then(m => ({ default: m.Exams })));

// Non-lazy components for critical path or smaller ones
import { ProfileSidebar } from './components/ProfileSidebar';
import { ColleaguesSidebar } from './components/ColleaguesSidebar';
import { ChatBubble } from './components/ChatBubble';
import { CallManager } from './components/CallManager';
import { FriendRequestManager } from './components/FriendRequestManager';
import { NotificationManager } from './components/NotificationManager';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isColleaguesOpen, setIsColleaguesOpen] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
        const userDocRef = doc(db, 'users', u.uid);
        
        // Fetch profile and handle loading in parallel
        getDoc(userDocRef).then((userDoc) => {
          if (userDoc.exists()) {
            const data = userDoc.data();
            setProfile(data);
            
            // Mark as online in background - don't await this
            updateDoc(userDocRef, { 
              isOnline: true, 
              lastSeen: serverTimestamp() 
            }).catch(err => console.error("Error marking online:", err));
          } else {
            // No profile found, probably need registration
            setProfile(null);
          }
          setLoading(false);
        }).catch((err) => {
          console.error("Error fetching profile:", err);
          setLoading(false);
        });

        // Handle offline on disconnect (setup listener)
        const handleOffline = () => {
          updateDoc(userDocRef, { isOnline: false, lastSeen: serverTimestamp() });
        };
        window.addEventListener('beforeunload', handleOffline);
        
      } else {
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <LoadingScreen />;

  if (!user || (user && !profile)) {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <Auth />
      </Suspense>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-brand-black flex flex-col font-sans selection:bg-magenta selection:text-white" dir="rtl">
        {/* Top Header */}
        <header className="fixed top-0 w-full h-16 bg-brand-black/90 backdrop-blur-xl border-b border-white/5 z-50 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 hover:bg-white/5 rounded-full text-gray-400 transition-all active:scale-95">
              <Menu size={22} />
            </button>
            <div className="flex flex-col">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 font-extrabold text-xl tracking-tighter leading-none">PRO DZ</span>
              <span className="text-[8px] text-gold font-bold tracking-widest uppercase">Teachers Platform</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsColleaguesOpen(true)}
              className="p-2 hover:bg-white/5 rounded-full text-gray-400 relative transition-all active:scale-95"
            >
              <Users size={20} />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full border-2 border-brand-black"></div>
            </button>
            <div className="h-8 w-[1px] bg-white/10 mx-1"></div>
            <img src={profile?.photoURL} alt="u" className="w-9 h-9 rounded-full border-2 border-magenta p-0.5" />
          </div>
        </header>

        {/* Content Area */}
        <main className="pt-16 pb-20 flex-1 bg-brand-dark">
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route path="/" element={<Feed userProfile={profile} />} />
              <Route path="/fiche" element={<FichePro userProfile={profile} />} />
              <Route path="/corrector" element={<SmartCorrector />} />
              <Route path="/exams" element={<Exams userProfile={profile} />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Suspense>
        </main>

        {/* Floating Components */}
        <ChatBubble user={profile} recipient={selectedRecipient} />
        <ProfileSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} user={profile} />
        <ColleaguesSidebar 
          isOpen={isColleaguesOpen} 
          onClose={() => setIsColleaguesOpen(false)} 
          currentUser={profile} 
          onSelectRecipient={(r) => setSelectedRecipient(r)}
        />
        <CallManager user={profile} />
        <FriendRequestManager currentUser={profile} />
        <NotificationManager user={profile} />

        {/* Bottom Nav */}
        <nav className="fixed bottom-0 w-full h-16 bg-brand-black border-t border-brand-purple/20 flex items-center justify-around px-2 z-[60]">
          <NavItem to="/" icon={<Home size={22} />} label="الرئيسية" />
          <NavItem to="/fiche" icon={<FileText size={22} />} label="مذكراتي" />
          <NavItem to="/corrector" icon={<Camera size={22} />} label="المصحح" />
          <NavItem to="/exams" icon={<GraduationCap size={22} />} label="اختبارات" />
        </nav>
      </div>
    </BrowserRouter>
  );
}

const NavItem = ({ to, icon, label }: { to: string; icon: any; label: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={cn(
        "flex flex-col items-center justify-center p-2 rounded-xl transition-all w-16 gap-1",
        isActive ? "text-brand-magenta scale-110" : "text-gray-500 hover:text-gray-300"
      )}
    >
      {icon}
      <span className="text-[9px] font-bold">{label}</span>
      {isActive && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-brand-magenta rounded-full mt-0.5" />}
    </Link>
  );
}
