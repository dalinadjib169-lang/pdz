import React, { useState, useEffect } from 'react';
import { auth, db, loginWithGoogle } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ReligiousHeader } from '../components/ReligiousHeader';
import { STATES, GRADES, MATERIALS } from '../lib/utils';
import { LogIn, UserPlus, Phone, Mail, GraduationCap } from 'lucide-react';

export const Auth: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [step, setStep] = useState(1); // 1: Initial Login, 2: Complete Profile
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    state: '',
    level: '',
    material: '',
    years: '',
    phone: ''
  });

  const handleLogin = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error("Login component error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (u) {
        const userDoc = await getDoc(doc(db, 'users', u.uid));
        if (userDoc.exists()) {
          // Already registered
          window.location.reload();
        } else {
          setUser(u);
          setStep(2);
        }
      }
    });
  }, []);

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: `${formData.firstName} ${formData.lastName}`,
        email: user.email,
        photoURL: user.photoURL,
        ...formData,
        createdAt: new Date().toISOString()
      });
      window.location.reload();
    } catch (error) {
      console.error("Profile creation error:", error);
      alert("خطأ في حفظ البيانات. يرجى المحاولة لاحقاً.");
    }
  };

  return (
    <div className="min-h-screen bg-brand-black flex flex-col items-center p-4">
      <div className="w-full max-w-md mt-10">
        <ReligiousHeader />
        
        {step === 1 ? (
          <div className="mt-12 space-y-6">
            <h1 className="text-3xl font-bold text-center text-white">مرحباً بك في <span className="text-brand-magenta">My Teach</span></h1>
            <p className="text-center text-gray-400">المنصة الأولى للأستاذ الجزائري</p>
            
            <button 
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full py-3 bg-white text-black rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6" alt="google" />
              {isLoading ? 'جاري التحقق...' : 'الدخول عبر Google'}
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-800"></div></div>
              <div className="relative flex justify-center text-xs"><span className="bg-brand-black px-2 text-gray-500">أو سجل يدوياً</span></div>
            </div>

            <button className="w-full py-3 bg-brand-purple text-white rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-brand-purple/80">
              <UserPlus size={20} />
              إنشاء حساب جديد
            </button>
            <button className="w-full py-3 border border-brand-purple text-white rounded-xl font-bold flex items-center justify-center gap-3">
              <LogIn size={20} />
              تسجيل الدخول
            </button>
          </div>
        ) : (
          <form onSubmit={handleCompleteProfile} className="mt-8 space-y-4 bg-gray-900/50 p-6 rounded-2xl border border-brand-purple/20">
            <h2 className="text-xl font-bold text-brand-gold text-center">أكمل معلوماتك المهنية</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <input 
                placeholder="الاسم" 
                className="bg-gray-800 border-none rounded-lg px-4 py-2 text-sm"
                required
                onChange={e => setFormData({...formData, firstName: e.target.value})}
              />
              <input 
                placeholder="اللقب" 
                className="bg-gray-800 border-none rounded-lg px-4 py-2 text-sm"
                required
                onChange={e => setFormData({...formData, lastName: e.target.value})}
              />
            </div>

            <select 
              className="w-full bg-gray-800 border-none rounded-lg px-4 py-2 text-sm"
              required
              onChange={e => setFormData({...formData, state: e.target.value})}
            >
              <option value="">اختر الولاية</option>
              {STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select 
              className="w-full bg-gray-800 border-none rounded-lg px-4 py-2 text-sm"
              required
              onChange={e => setFormData({...formData, level: e.target.value})}
            >
              <option value="">اختر الطور</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>

            <select 
              className="w-full bg-gray-800 border-none rounded-lg px-4 py-2 text-sm"
              required
              onChange={e => setFormData({...formData, material: e.target.value})}
            >
              <option value="">اختر الاختصاص</option>
              {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>

            <input 
              type="number"
              placeholder="سنوات الخبرة" 
              className="w-full bg-gray-800 border-none rounded-lg px-4 py-2 text-sm"
              required
              onChange={e => setFormData({...formData, years: e.target.value})}
            />

            <input 
              type="tel"
              placeholder="رقم الهاتف" 
              className="w-full bg-gray-800 border-none rounded-lg px-4 py-2 text-sm"
              required
              onChange={e => setFormData({...formData, phone: e.target.value})}
            />

            <button type="submit" className="w-full py-3 bg-brand-magenta text-white font-bold rounded-xl shadow-lg shadow-brand-magenta/20">
              دخول للمنصة
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
