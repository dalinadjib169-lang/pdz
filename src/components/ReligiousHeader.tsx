import React from 'react';

export const ReligiousHeader: React.FC = () => {
  return (
    <div className="bg-black border-b border-purple-900/50 py-2 text-center relative w-full">
      <div className="religious-text text-sm mb-1 shiny-text">بسم الله الرحمن الرحيم</div>
      <div className="religious-text text-lg font-bold shiny-text">اللهم صلي و سلم على سيدنا محمد</div>
      <div className="flex justify-between items-center px-6 mt-1">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🇩🇿</span>
          <h1 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 uppercase">
            Pro DZ
          </h1>
        </div>
        <div className="text-[10px] text-red-500 font-bold uppercase tracking-[0.2em] hidden sm:block">
          Developer: Dali Nadjib
        </div>
      </div>
    </div>
  );
};
