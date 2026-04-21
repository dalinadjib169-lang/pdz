import React from 'react';
import { Home, FileText, Camera, FileCheck, User, LogOut, ChevronRight, Settings, Info } from 'lucide-react';
import { logout } from '../lib/firebase';
import { cn } from '../lib/utils';

export const ProfileSidebar: React.FC<{ isOpen: boolean; onClose: () => void; user: any }> = ({ isOpen, onClose, user }) => {
  return (
    <>
      {/* Backdrop */}
      {isOpen && <div className="fixed inset-0 bg-black/60 z-[200] backdrop-blur-sm" onClick={onClose} />}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed top-0 left-0 h-full w-72 bg-brand-black border-r border-brand-purple z-[201] transition-transform duration-300 ease-in-out p-6 flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full border-2 border-brand-magenta overflow-hidden">
              <img src={user?.photoURL} alt="p" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">{user?.displayName}</h3>
              <p className="text-[10px] text-brand-gold">{user?.material} | {user?.level}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <ChevronRight size={24} />
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={<User size={18} />} label="تعديل الملف الشخصي" />
          <SidebarItem icon={<Settings size={18} />} label="الإعدادات والمظهر" />
          <SidebarItem icon={<Info size={18} />} label="عن منصة My Teach" />
          <div className="pt-4 border-t border-white/5 mt-4">
            <h4 className="text-[10px] text-gray-600 mb-2 font-bold px-2">أدواتي المحفوظة</h4>
            <SidebarItem icon={<FileText size={18} />} label="مذكراتي" />
            <SidebarItem icon={<FileCheck size={18} />} label="اختباراتي" />
          </div>
        </nav>

        <button 
          onClick={logout}
          className="mt-auto flex items-center gap-3 text-brand-red font-bold text-sm hover:translate-x-1 transition-transform p-3 rounded-xl hover:bg-brand-red/10"
        >
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </div>
    </>
  );
};

const SidebarItem = ({ icon, label }: { icon: any; label: string }) => (
  <button className="w-full flex items-center gap-4 text-gray-300 hover:text-brand-magenta hover:bg-brand-purple/10 p-3 rounded-xl transition-all group">
    <span className="group-hover:scale-110 transition-transform">{icon}</span>
    <span className="text-sm font-medium">{label}</span>
  </button>
);
