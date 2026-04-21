import React, { useState, useEffect, useRef } from 'react';
import { generateLessonPlan } from '../lib/gemini';
import { ReligiousHeader } from '../components/ReligiousHeader';
import { 
  FileText, Sparkles, Download, Printer, RotateCcw, Save, 
  Settings, User, GraduationCap, School, Book, 
  Layers, Target, Info, ZoomIn, ZoomOut, FileArchive 
} from 'lucide-react';
import { GRADES, MATERIALS } from '../lib/utils';
import { cn } from '../lib/utils';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { motion } from 'motion/react';

export const FichePro: React.FC<{ userProfile: any }> = ({ userProfile }) => {
  const [inputs, setInputs] = useState({
    teacherName: localStorage.getItem('fp_teacherName') || userProfile.displayName || '',
    school: localStorage.getItem('fp_school') || '',
    material: userProfile.material || 'الرياضيات',
    level: userProfile.level || 'الأولى متوسط',
    section: '',
    field: '',
    source: '',
    competence: '',
    notes: '',
    rememberMe: localStorage.getItem('fp_rememberMe') === 'true'
  });

  const [style, setStyle] = useState('رسمي');
  const [template, setTemplate] = useState('كلاسيكي'); // كلاسيكي, احترافي, إبداعي, خارق
  const [result, setResult] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [zoom, setZoom] = useState(1);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inputs.rememberMe) {
      localStorage.setItem('fp_teacherName', inputs.teacherName);
      localStorage.setItem('fp_school', inputs.school);
      localStorage.setItem('fp_rememberMe', 'true');
    } else {
      localStorage.removeItem('fp_teacherName');
      localStorage.removeItem('fp_school');
      localStorage.setItem('fp_rememberMe', 'false');
    }
  }, [inputs.teacherName, inputs.school, inputs.rememberMe]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const plan = await generateLessonPlan(inputs, style);
      setResult(plan);
    } catch (error) {
      console.error(error);
      alert('حدث خطأ أثناء التوليد. يرجى المحاولة لاحقاً.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getLabel = (type: 'field' | 'source' | 'module') => {
    const mat = inputs.material;
    const isFrench = mat.includes('الفرنسية');
    const isEnglish = mat.includes('الإنجليزية');
    const isArabic = mat.includes('العربية');

    if (type === 'source') {
      if (isFrench) return 'Projet / Objet';
      if (isEnglish) return 'Sequence / Step';
      if (isArabic) return 'المحتوى المعرفي';
      return 'المورد المعرفي';
    }
    if (type === 'field') {
      if (isFrench) return 'Domaine / Compétence';
      if (isEnglish) return 'Domain / Skill';
      return 'الميدان';
    }
    if (type === 'module') {
      if (isFrench) return 'Projet N°';
      if (isEnglish) return 'Sequence N°';
      return 'المقطع / الوحدة';
    }
    return '';
  };

  const exportPDF = async () => {
    if (!resultRef.current) return;
    const canvas = await html2canvas(resultRef.current, {
      scale: 2 * zoom,
      useCORS: true,
      backgroundColor: '#ffffff'
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    // If it spans more than 1 page, we might need adjustments, 
    // but usually a4 fit is requested.
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`مذكرة_${inputs.material}_${inputs.source}.pdf`);
  };

  const exportWord = () => {
    // Simple way to download HTML as Word
    const html = resultRef.current?.innerHTML || '';
    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `مذكرة_${inputs.material}.doc`;
    link.click();
  };

  const handleContentEdit = (path: string, val: string) => {
    const newResult = { ...result };
    if (path.startsWith('header.')) {
      const key = path.split('.')[1];
      newResult.header[key] = val;
    } else if (path.startsWith('phases[')) {
      const index = parseInt(path.match(/\[(\d+)\]/)![1]);
      const key = path.split('.')[1];
      newResult.phases[index][key] = val;
    }
    setResult(newResult);
  };

  const templates = [
    { id: 'كلاسيكي', name: 'كلاسيكي', color: 'bg-slate-200' },
    { id: 'احترافي', name: 'احترافي', color: 'bg-blue-600' },
    { id: 'إبداعي', name: 'إبداعي', color: 'bg-magenta' },
    { id: 'مميز', name: 'مميز', color: 'bg-emerald-600' },
    { id: 'خارق', name: 'خارق', color: 'bg-amber-600' },
  ];

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto p-4 space-y-8 pb-24" dir="rtl">
      <ReligiousHeader />
      
      {/* Dynamic Hero Header */}
      <div className="relative overflow-hidden rounded-[40px] bg-brand-black border border-brand-purple/30 p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-magenta/10 blur-[100px] -translate-y-1/2 translate-x-1/2 rounded-full" />
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 active-gradient rounded-3xl flex items-center justify-center rotate-3 shadow-2xl">
              <FileText className="text-white" size={40} />
            </div>
            <div>
              <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-1">FICHE GENERATOR</h2>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-magenta/20 text-magenta text-[9px] font-black rounded-full uppercase tracking-widest border border-magenta/30">AI Powered v2.0</span>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">توليد مذكرات المنهاج الجزائري باحترافية</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="flex bg-white/5 rounded-2xl p-1 border border-white/5 shadow-inner">
               {['رسمي', 'مبسط', 'احترافي'].map(s => (
                 <button 
                  key={s}
                  onClick={() => setStyle(s)}
                  className={cn(
                    "px-6 py-3 rounded-xl text-[10px] font-black transition-all uppercase tracking-widest",
                    style === s ? "bg-magenta text-white shadow-xl" : "text-gray-500 hover:text-white"
                  )}
                 >
                   {s}
                 </button>
               ))}
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Input Panel */}
        <div className="xl:col-span-4 space-y-6">
          <div className="glass-panel p-8 rounded-[35px] border-magenta/20 shadow-xl space-y-8">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <Settings size={18} className="text-magenta" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">إعدادات المذكرة</h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer group">
                <span className="text-[9px] font-bold text-gray-500 group-hover:text-magenta transition-colors">تذكرني</span>
                <input 
                  type="checkbox" 
                  className="w-4 h-4 rounded border-white/10 bg-white/5 checked:bg-magenta transition-all"
                  checked={inputs.rememberMe}
                  onChange={e => setInputs({...inputs, rememberMe: e.target.checked})}
                />
              </label>
            </div>

            <div className="space-y-6">
               {/* Identity */}
               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><User size={12}/> الأستاذ(ة)</label>
                   <input 
                    value={inputs.teacherName}
                    onChange={e => setInputs({...inputs, teacherName: e.target.value})}
                    placeholder="الاسم واللقب..." 
                    className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 focus:ring-4 focus:ring-magenta/10 transition-all outline-none"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><School size={12}/> المؤسسة</label>
                   <input 
                    value={inputs.school}
                    onChange={e => setInputs({...inputs, school: e.target.value})}
                    placeholder="اسم المدرسة..." 
                    className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 focus:ring-4 focus:ring-magenta/10 transition-all outline-none"
                   />
                 </div>
               </div>

               {/* Educational context */}
               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><Book size={12}/> المادة</label>
                   <select 
                    value={inputs.material}
                    onChange={e => setInputs({...inputs, material: e.target.value})}
                    className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 transition-all outline-none appearance-none"
                   >
                     {MATERIALS.map(m => <option key={m} value={m} className="bg-brand-black">{m}</option>)}
                   </select>
                 </div>
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><GraduationCap size={12}/> المستوى</label>
                   <select 
                    value={inputs.level}
                    onChange={e => setInputs({...inputs, level: e.target.value})}
                    className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 transition-all outline-none appearance-none"
                   >
                     {GRADES.map(g => <option key={g} value={g} className="bg-brand-black">{g}</option>)}
                   </select>
                 </div>
               </div>

                 <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><Layers size={12}/> {getLabel('module')}</label>
                   <input 
                    placeholder="رقم المقطع..." 
                    onChange={e => setInputs({...inputs, section: e.target.value})}
                    className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 transition-all outline-none"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><Layers size={12}/> {getLabel('field')}</label>
                   <input 
                    placeholder="عددي، هندسي..." 
                    onChange={e => setInputs({...inputs, field: e.target.value})}
                    className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 transition-all outline-none"
                   />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><Info size={12}/> {getLabel('source')}</label>
                 <input 
                  placeholder="..." 
                  onChange={e => setInputs({...inputs, source: e.target.value})}
                  className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 transition-all outline-none"
                 />
               </div>

               <div className="space-y-2">
                 <label className="flex items-center gap-2 text-[9px] font-black text-gray-500 uppercase tracking-widest px-2"><Target size={12}/> الكفاءة المستهدفة</label>
                 <textarea 
                  placeholder="ما الذي يجب أن يتعلمه التلميذ؟" 
                  onChange={e => setInputs({...inputs, competence: e.target.value})}
                  className="w-full bg-white/5 rounded-2xl px-5 py-4 text-xs border border-white/5 focus:border-magenta/50 transition-all outline-none h-20 resize-none"
                 />
               </div>

               <div className="space-y-2">
                 <label className="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-widest px-2">تعليمات إضافية (اختياري)</label>
                 <textarea 
                  placeholder="أضف نصاً، موضوعاً معينًا أو طريقة تدريس يتبعها الذكاء الاصطناعي..." 
                  onChange={e => setInputs({...inputs, notes: e.target.value})}
                  className="w-full bg-white/10 rounded-2xl px-5 py-4 text-xs border border-white/10 focus:border-magenta/50 transition-all outline-none h-24 resize-none"
                 />
               </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-5 active-gradient text-white font-black uppercase tracking-[0.3em] rounded-[22px] flex items-center justify-center gap-3 shadow-2xl shadow-magenta/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
            >
              {isGenerating ? <RotateCcw className="animate-spin" /> : <Sparkles size={22} className="animate-pulse" />}
              توليد المذكرة الذكية
            </button>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="glass-panel rounded-[40px] overflow-hidden flex flex-col shadow-2xl border-white/5 min-h-[800px]">
            {/* Toolbar */}
            <div className="px-8 py-5 border-b border-white/5 flex flex-wrap items-center justify-between gap-6 bg-white/5">
              <div className="flex items-center gap-6">
                <div className="flex bg-brand-black p-1 rounded-xl border border-white/5">
                   {templates.map(t => (
                     <button
                      key={t.id}
                      onClick={() => setTemplate(t.id)}
                      className={cn(
                        "w-8 h-8 rounded-lg transition-all flex items-center justify-center",
                        template === t.id ? "bg-white scale-110 shadow-xl" : "opacity-30 hover:opacity-60"
                      )}
                      title={t.name}
                     >
                        <div className={cn("w-3 h-3 rounded-full", t.color)} />
                     </button>
                   ))}
                </div>
                <div className="h-6 w-[1px] bg-white/10" />
                <div className="flex items-center gap-2">
                  <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-2 hover:bg-white/10 rounded-lg text-gray-500"><ZoomOut size={18}/></button>
                  <span className="text-[10px] font-black text-gray-400 w-12 text-center">{Math.round(zoom * 100)}%</span>
                  <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="p-2 hover:bg-white/10 rounded-lg text-gray-500"><ZoomIn size={18}/></button>
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={exportWord} className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-gray-300 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                  <FileArchive size={16} /> Word
                </button>
                <button 
                  onClick={exportPDF} 
                  disabled={!result}
                  className="flex items-center gap-2 px-8 py-3 bg-magenta text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-magenta/20 transition-all hover:scale-105 active:scale-95 disabled:grayscale"
                >
                  <Download size={16} /> PDF
                </button>
              </div>
            </div>

            {/* Display Area */}
            <div className="flex-1 bg-slate-900/50 p-12 overflow-x-auto selection:bg-magenta/30 custom-scrollbar flex justify-center items-start">
              <div 
                ref={resultRef}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', minWidth: '800px' }}
                className={cn(
                  "bg-white p-12 rounded shadow-[0_30px_100px_rgba(0,0,0,0.5)] transition-all duration-500",
                  template === 'كلاسيكي' && "moudhakira-classic",
                  template === 'احترافي' && "moudhakira-pro",
                  template === 'إبداعي' && "moudhakira-creative",
                  template === 'مميز' && "moudhakira-unique",
                  template === 'خارق' && "moudhakira-super"
                )}
              >
                {result ? (
                  <div className="lesson-plan-container text-brand-black font-serif leading-relaxed text-right" dir="rtl">
                    {/* Header Table */}
                    <table className="w-full border-collapse mb-8 lesson-header-table">
                      <tbody>
                        <tr>
                          <td className="p-3 border font-bold bg-slate-50 w-1/4">المؤسسة:</td>
                          <td className="p-3 border" contentEditable onBlur={e => handleContentEdit('header.school', e.currentTarget.textContent || '')}>{result.header.school}</td>
                          <td className="p-3 border font-bold bg-slate-50 w-1/4">الأستاذ:</td>
                          <td className="p-3 border" contentEditable onBlur={e => handleContentEdit('header.teacher', e.currentTarget.textContent || '')}>{result.header.teacher}</td>
                        </tr>
                        <tr>
                          <td className="p-3 border font-bold bg-slate-50">المادة:</td>
                          <td className="p-3 border">{result.header.subject}</td>
                          <td className="p-3 border font-bold bg-slate-50">المستوى:</td>
                          <td className="p-3 border">{result.header.level}</td>
                        </tr>
                        <tr>
                          <td className="p-3 border font-bold bg-slate-50">{getLabel('module')}:</td>
                          <td className="p-3 border" contentEditable onBlur={e => handleContentEdit('header.module', e.currentTarget.textContent || '')}>{result.header.module}</td>
                          <td className="p-3 border font-bold bg-slate-50">{getLabel('field')}:</td>
                          <td className="p-3 border" contentEditable onBlur={e => handleContentEdit('header.field', e.currentTarget.textContent || '')}>{result.header.field}</td>
                        </tr>
                        <tr>
                          <td className="p-3 border font-bold bg-slate-50">{getLabel('source')}:</td>
                          <td className="p-3 border" colSpan={3} contentEditable onBlur={e => handleContentEdit('header.topic', e.currentTarget.textContent || '')}>{result.header.topic}</td>
                        </tr>
                        <tr>
                          <td className="p-3 border font-bold bg-slate-50">الكفاءة المستهدفة:</td>
                          <td className="p-3 border" colSpan={3} contentEditable onBlur={e => handleContentEdit('header.competence', e.currentTarget.textContent || '')}>{result.header.competence}</td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Phases Table */}
                    <table className="w-full border-collapse lesson-phases-table">
                      <thead className="bg-slate-100">
                        <tr>
                          <th className="p-4 border font-black text-sm w-20">المراحل</th>
                          <th className="p-4 border font-black text-sm">الأنشطة التعليمية التعلمية</th>
                          <th className="p-4 border font-black text-sm w-1/4">السندات / التعليمات</th>
                          <th className="p-4 border font-black text-sm w-1/4">مؤشرات الكفاءة</th>
                          <th className="p-4 border font-black text-sm w-16">الزمن</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.phases.map((phase: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 border font-bold text-center bg-slate-50/50" contentEditable onBlur={e => handleContentEdit(`phases[${i}].title`, e.currentTarget.textContent || '')}>{phase.title}</td>
                            <td className="p-0 border">
                               <div className="p-4 space-y-4">
                                  <div className="font-bold border-b border-dashed border-slate-200 pb-2 mb-2 underline decoration-magenta/30 decoration-2 underline-offset-4">أنشطة الأستاذ:</div>
                                  <div className="text-sm" contentEditable onBlur={e => handleContentEdit(`phases[${i}].teacherActivity`, e.currentTarget.textContent || '')}>{phase.teacherActivity}</div>
                                  <div className="font-bold border-b border-dashed border-slate-200 pb-2 mb-2 underline decoration-magenta/30 decoration-2 underline-offset-4">أنشطة المتعلم:</div>
                                  <div className="text-sm" contentEditable onBlur={e => handleContentEdit(`phases[${i}].studentActivity`, e.currentTarget.textContent || '')}>{phase.studentActivity}</div>
                               </div>
                            </td>
                            <td className="p-4 border text-sm align-top italic text-slate-600" contentEditable onBlur={e => handleContentEdit(`phases[${i}].intent`, e.currentTarget.textContent || '')}>{phase.intent}</td>
                            <td className="p-4 border text-sm align-top font-medium" contentEditable onBlur={e => handleContentEdit(`phases[${i}].indicators`, e.currentTarget.textContent || '')}>{phase.indicators}</td>
                            <td className="p-4 border text-center font-mono text-xs font-bold" contentEditable onBlur={e => handleContentEdit(`phases[${i}].duration`, e.currentTarget.textContent || '')}>{phase.duration}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 py-40">
                    <motion.div 
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                    >
                      <FileText size={120} className="mb-10 opacity-5" />
                    </motion.div>
                    <p className="font-sans font-black tracking-[0.4em] uppercase text-sm opacity-30 text-center leading-loose">
                      قم بإدخال تفاصيل الدرس<br/>لبناء مذكرة احترافية بالذكاء الاصطناعي
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        /* Lesson Plan Templates */
        .moudhakira-classic td, .moudhakira-classic th { border-color: #CBD5E1; }
        .moudhakira-classic .lesson-phases-table thead { background: #F1F5F9; color: #1E293B; }
        
        .moudhakira-pro { border-top: 20px solid #2563EB; }
        .moudhakira-pro td, .moudhakira-pro th { border-color: #E2E8F0; }
        .moudhakira-pro h3, .moudhakira-pro .phase-title { color: #2563EB; }
        
        .moudhakira-creative { border-top: 20px solid #BE185D; border-right: 5px solid #BE185D; }
        .moudhakira-creative .lesson-header-table td:nth-child(odd) { background: #FFF1F2; color: #BE185D; }
        
        .moudhakira-unique { border: 2px solid #059669; border-radius: 8px; overflow: hidden; }
        .moudhakira-unique .lesson-phases-table thead { background: #059669; color: white; }
        
        .moudhakira-super { box-shadow: 0 0 0 10px #D97706; }
        .moudhakira-super .lesson-phases-table thead { background: #D97706; color: white; font-family: 'Anton', sans-serif; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 10px; height: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(190, 24, 93, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(190, 24, 93, 0.4); }
      `}</style>
    </div>
  );
};
