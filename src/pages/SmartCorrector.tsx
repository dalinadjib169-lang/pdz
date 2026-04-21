import React, { useState } from 'react';
import { ReligiousHeader } from '../components/ReligiousHeader';
import { Camera, Image as ImageIcon, Send, Sparkles, CheckCircle, AlertCircle, Trash2, Edit } from 'lucide-react';
import { uploadToCloudinary } from '../lib/cloudinary';
import { correctStudentPaper } from '../lib/gemini';
import { cn } from '../lib/utils';

export const SmartCorrector: React.FC = () => {
  const [paper, setPaper] = useState<File | null>(null);
  const [paperUrl, setPaperUrl] = useState('');
  const [modelAnswer, setModelAnswer] = useState('');
  const [scoring, setScoring] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState('');
  const [studentName, setStudentName] = useState('');

  const handleProcess = async () => {
    if (!paper || !modelAnswer) return;
    setIsProcessing(true);
    try {
      const url = await uploadToCloudinary(paper);
      setPaperUrl(url);
      const correction = await correctStudentPaper(url, modelAnswer, scoring);
      setResult(correction);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-4 space-y-6 pb-24">
      <ReligiousHeader />
      <div className="flex items-center gap-4 bg-brand-magenta/10 border border-magenta/20 p-6 rounded-2xl shadow-2xl">
        <div className="p-3 bg-magenta/20 rounded-xl">
          <Camera className="text-magenta" size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase">SMART SCAN</h2>
          <p className="text-[10px] text-brand-gold font-bold uppercase tracking-widest">تصحيح آلي فوري بتقنية AI</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Setup */}
        <div className="space-y-6 glass-panel p-8 rounded-3xl">
          <div className="space-y-1">
            <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">اسم التلميذ</label>
            <input 
              placeholder="اكتب الاسم هنا..." 
              className="w-full bg-white/5 rounded-xl px-4 py-3 text-xs border border-white/5 focus:border-magenta/50 transition-colors outline-none"
              value={studentName}
              onChange={e => setStudentName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">صورة ورقة التلميذ</label>
            <label className="w-full h-56 border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all overflow-hidden relative group">
              {paper ? (
                <img src={URL.createObjectURL(paper)} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="paper" />
              ) : (
                <>
                  <div className="p-4 bg-white/5 rounded-full mb-3 group-hover:bg-magenta/20 transition-colors">
                    <Camera size={40} className="text-gray-500 group-hover:text-magenta" />
                  </div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em]">التقط صورة بوضوح</span>
                </>
              )}
              <input type="file" className="hidden" accept="image/*" onChange={e => setPaper(e.target.files?.[0] || null)} />
            </label>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">الإجابة النموذجية</label>
              <textarea 
                placeholder="أدخل النص الصحيح للمقارنة..." 
                className="w-full bg-white/5 rounded-xl px-4 py-3 text-xs border border-white/5 focus:border-magenta/50 transition-colors h-24 outline-none resize-none"
                onChange={e => setModelAnswer(e.target.value)}
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">سياسة التنقيط</label>
              <input 
                placeholder="مثال: السؤال الأول 5ن..." 
                className="w-full bg-white/5 rounded-xl px-4 py-3 text-xs border border-white/5 focus:border-magenta/50 transition-colors outline-none"
                onChange={e => setScoring(e.target.value)}
              />
            </div>
          </div>

          <button 
            onClick={handleProcess}
            disabled={isProcessing || !paper || !modelAnswer}
            className="w-full py-4 active-gradient text-white font-black uppercase tracking-[0.3em] rounded-2xl flex items-center justify-center gap-3 hover:opacity-90 shadow-2xl disabled:opacity-30 active:scale-95 transition-all"
          >
            {isProcessing ? <Sparkles className="animate-spin" /> : <Camera size={20} />}
            بدء التصحيح الذكي
          </button>
        </div>

        {/* Correction Result */}
        <div className="glass-panel rounded-3xl overflow-hidden min-h-[600px] flex flex-col shadow-inner border-white/5">
          <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
            <span className="text-[10px] text-gold font-black uppercase tracking-widest">تحليل الورقة والنتائج</span>
            <div className="flex gap-4">
              <button className="text-gray-500 hover:text-white"><Edit size={18} /></button>
              <button className="text-gray-500 hover:text-red-500"><Trash2 size={18} /></button>
            </div>
          </div>
          <div className="flex-1 p-8 overflow-y-auto bg-brand-dark/50">
            {result ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4 p-4 glass-panel rounded-2xl border-magenta/20">
                  <div className="w-14 h-14 rounded-2xl active-gradient text-white flex items-center justify-center font-black text-2xl shadow-xl">
                    {studentName ? studentName[0] : 'U'}
                  </div>
                  <div>
                    <h4 className="font-black text-lg tracking-tight uppercase">{studentName || 'Unknown Student'}</h4>
                    <p className="text-[10px] text-magenta font-bold uppercase tracking-widest">AI Correction Verified</p>
                  </div>
                </div>
                <div className="glass-panel p-6 rounded-2xl border-white/5 selection:bg-magenta/20">
                  <div className="text-gray-200 whitespace-pre-wrap font-mono text-sm leading-relaxed">
                    {result}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-800">
                {isProcessing ? (
                  <div className="text-center space-y-6">
                    <div className="relative inline-block">
                      <Camera size={80} className="animate-pulse text-magenta" />
                      <div className="absolute inset-0 bg-magenta/20 blur-2xl animate-pulse rounded-full"></div>
                    </div>
                    <p className="font-black uppercase tracking-widest text-xs animate-pulse text-magenta/60">جاري مسح الورقة ضوئياً وكشف الأخطاء...</p>
                  </div>
                ) : (
                  <>
                    <AlertCircle size={64} className="mb-6 opacity-5" />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">بانتظار التقاط صورة الورقة</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
