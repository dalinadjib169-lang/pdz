import React, { useState } from 'react';
import { generateExam } from '../lib/gemini';
import { ReligiousHeader } from '../components/ReligiousHeader';
import { GraduationCap, Sparkles, Plus, Trash2, FileText, Download, RotateCcw } from 'lucide-react';
import { GRADES, MATERIALS } from '../lib/utils';
import { cn } from '../lib/utils';

export const Exams: React.FC<{ userProfile: any }> = ({ userProfile }) => {
  const [inputs, setInputs] = useState({
    material: userProfile.material || '',
    level: userProfile.level || '',
    school: '',
    duration: 'ساعة واحدة',
    type: 'فرض'
  });
  const [exercises, setExercises] = useState([{ section: '', competence: '' }]);
  const [hasSituational, setHasSituational] = useState(true);
  const [result, setResult] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const addExercise = () => setExercises([...exercises, { section: '', competence: '' }]);
  const removeExercise = (index: number) => setExercises(exercises.filter((_, i) => i !== index));

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const exam = await generateExam(inputs, exercises);
      setResult(exam);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto p-4 space-y-6 pb-24">
      <ReligiousHeader />
      <div className="flex items-center gap-4 bg-brand-magenta/10 border border-magenta/20 p-6 rounded-2xl shadow-2xl">
        <div className="p-3 bg-magenta/20 rounded-xl">
          <GraduationCap className="text-magenta" size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase">PRO EXAMS</h2>
          <p className="text-[10px] text-brand-gold font-bold uppercase tracking-widest">توليد المواضيع والأسئلة باحترافية</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6 glass-panel p-8 rounded-3xl">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">نوع الاختبار</label>
              <select className="w-full bg-white/5 rounded-xl px-4 py-3 text-xs border border-white/5 focus:border-magenta/50 transition-colors" value={inputs.type} onChange={e => setInputs({...inputs, type: e.target.value})}>
                <option className="bg-brand-black">فرض</option>
                <option className="bg-brand-black">اختبار</option>
                <option className="bg-brand-black">تقويم</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">المستوى</label>
              <select className="w-full bg-white/5 rounded-xl px-4 py-3 text-xs border border-white/5 focus:border-magenta/50 transition-colors" value={inputs.level} onChange={e => setInputs({...inputs, level: e.target.value})}>
                {GRADES.map(g => <option key={g} value={g} className="bg-brand-black">{g}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-400">التمارين والمقاطع</h3>
            {exercises.map((ex, i) => (
              <div key={i} className="p-3 bg-brand-purple/5 rounded-xl border border-brand-purple/20 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-brand-magenta">تمرين {i + 1}</span>
                  <button onClick={() => removeExercise(i)} className="text-brand-red"><Trash2 size={14} /></button>
                </div>
                <input 
                  placeholder="المقطع" 
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-xs"
                  onChange={e => {
                    const newEx = [...exercises];
                    newEx[i].section = e.target.value;
                    setExercises(newEx);
                  }}
                />
                <input 
                  placeholder="الكفاءة" 
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-xs"
                  onChange={e => {
                    const newEx = [...exercises];
                    newEx[i].competence = e.target.value;
                    setExercises(newEx);
                  }}
                />
              </div>
            ))}
            <button onClick={addExercise} className="w-full py-2 border-2 border-dashed border-gray-700 rounded-xl text-gray-500 hover:text-brand-gold hover:border-brand-gold transition-all flex items-center justify-center gap-2">
              <Plus size={16} />
              إضافة تمرين
            </button>
          </div>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" checked={hasSituational} onChange={e => setHasSituational(e.target.checked)} className="w-4 h-4 rounded border-white/10 bg-white/5 text-magenta focus:ring-magenta" />
            <span className="text-[10px] font-black text-gray-400 group-hover:text-white transition-colors uppercase tracking-widest">توليد وضعية إدماجية مركبة</span>
          </label>

          <button 
            onClick={handleGenerate}
            disabled={isGenerating || exercises.length === 0}
            className="w-full py-4 active-gradient text-white font-black uppercase tracking-[0.3em] rounded-2xl flex items-center justify-center gap-3 hover:opacity-90 shadow-2xl disabled:opacity-30 active:scale-95 transition-all"
          >
            {isGenerating ? <RotateCcw className="animate-spin" /> : <Sparkles size={20} />}
            توليد الموضوع الآن
          </button>
        </div>

        <div className="glass-panel rounded-3xl overflow-hidden min-h-[600px] flex flex-col shadow-inner border-white/5">
          <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center text-white">
            <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">معاينة ورقة الاختبار</span>
            <button className="text-magenta hover:scale-110 transition-transform"><Download size={20} /></button>
          </div>
          <div className="flex-1 p-10 text-brand-black overflow-y-auto whitespace-pre-wrap font-serif leading-relaxed text-base bg-slate-50 selection:bg-magenta/20">
            {result || (
              <div className="h-full flex flex-col items-center justify-center text-slate-300">
                <GraduationCap size={64} className="mb-6 opacity-10" />
                <p className="font-sans font-bold tracking-widest uppercase text-xs opacity-40 text-center">حدد المعايير والتمارين<br/>لتوليد موضوعك الاحترافي</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
