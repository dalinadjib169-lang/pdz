import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, Sparkles } from 'lucide-react';

export const LoadingScreen: React.FC = () => {
    const [hintIndex, setHintIndex] = useState(0);
    const hints = [
        "جاري تحضير مذكراتك الذكية...",
        "ربِّ زدني علماً وانفعني بما علمتني",
        "الأستاذ: شمعة تحترق لتضيء دروب الآخرين",
        "جاري الاتصال بمجتمع الأساتذة الجزائريين...",
        "كن عالماً.. أو متعلماً.. ولا تكن الثالثة"
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setHintIndex((prev) => (prev + 1) % hints.length);
        }, 2500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 bg-brand-black z-[1000] flex flex-col items-center justify-center p-6 overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-magenta/10 blur-[120px] rounded-full" />
            
            <div className="relative flex flex-col items-center">
                {/* Animated Logo Icon */}
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 100 }}
                    className="w-24 h-24 bg-gradient-to-br from-magenta to-brand-purple rounded-[32px] flex items-center justify-center shadow-[0_0_50px_rgba(190,24,93,0.5)] mb-8 border-2 border-white/20"
                >
                    <GraduationCap size={48} className="text-white" />
                    <motion.div 
                        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute inset-0 bg-white/20 rounded-[32px]"
                    />
                </motion.div>

                {/* Text Logo */}
                <div className="text-center mb-12">
                    <motion.h1 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-magenta to-white bg-[length:200%_auto] animate-shimmer"
                    >
                        PRO DZ
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        transition={{ delay: 0.5 }}
                        className="text-[10px] text-white font-bold uppercase tracking-[0.4em] mt-2"
                    >
                        المنصة المهنية للأستاذ الجزائري
                    </motion.p>
                </div>

                {/* Loading Bar */}
                <div className="w-64 h-1.5 bg-white/5 rounded-full overflow-hidden mb-6 border border-white/5 relative">
                    <motion.div 
                        initial={{ x: '-100%' }}
                        animate={{ x: '100%' }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-magenta to-transparent w-1/2"
                    />
                </div>

                {/* Dynamic Hints */}
                <div className="h-8 flex flex-col items-center">
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={hintIndex}
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -10, opacity: 0 }}
                            className="text-xs font-bold text-gray-400 text-center"
                        >
                            {hints[hintIndex]}
                        </motion.p>
                    </AnimatePresence>
                </div>
            </div>

            {/* Bottom Credit */}
            <div className="absolute bottom-10 flex items-center gap-2 opacity-20">
                <Sparkles size={14} className="text-magenta" />
                <span className="text-[10px] font-black tracking-widest text-white uppercase italic">Developed with passion for education</span>
            </div>
        </div>
    );
};
