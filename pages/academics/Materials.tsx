import React, { useState, useEffect } from 'react';
import { BookMarked, Download, FileText, Video, ExternalLink, Search } from 'lucide-react';
import { DataService } from '../../services/dataService';

const Materials: React.FC = () => {
  const [materials, setMaterials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    const data = await DataService.getMaterials();
    setMaterials(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('umu_data_update', loadData);
    return () => window.removeEventListener('umu_data_update', loadData);
  }, []);

  return (
    <div className="p-8 animate-fade-in max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Study Materials</h1>
          <p className="text-slate-500 font-medium">Resources and lecture notes synchronized in real-time.</p>
        </div>
        <div className="relative group">
           <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition-colors" />
           <input type="text" placeholder="Search resources..." className="pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-[20px] text-xs font-bold outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 w-64 lg:w-80 shadow-sm" />
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center animate-pulse text-slate-400 font-bold uppercase tracking-widest text-xs">Accessing University Repository...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {materials.map((item, i) => (
            <div key={i} className="bg-white rounded-[40px] border border-slate-200 shadow-premium overflow-hidden hover:shadow-2xl hover:border-brand-300 transition-all group">
              <div className="p-8">
                 <div className={`w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center mb-8 group-hover:bg-brand-600 group-hover:text-white transition-all duration-500 group-hover:rotate-6 shadow-sm text-slate-400`}>
                    {item.type === 'VIDEO' ? <Video size={30} /> : <FileText size={30} />}
                 </div>
                 <div className="mb-8">
                    <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">{item.subject}</span>
                    <h3 className="text-xl font-black text-slate-900 mt-2 leading-tight min-h-[3rem]">{item.title}</h3>
                 </div>
                 <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest border-t border-slate-50 pt-8">
                    <span>{item.type} • {item.size || item.duration}</span>
                    <span>{item.date}</span>
                 </div>
              </div>
              <button className="w-full py-5 bg-slate-50 border-t border-slate-100 font-black text-[10px] uppercase tracking-[0.2em] text-slate-600 flex items-center justify-center hover:bg-brand-600 hover:text-white transition-all active:scale-95">
                 <Download size={16} className="mr-2" /> Access Content
              </button>
            </div>
          ))}
          {materials.length === 0 && (
            <div className="lg:col-span-3 py-32 text-center bg-white rounded-[64px] border-4 border-dashed border-slate-100">
               <BookMarked size={48} className="mx-auto text-slate-200 mb-6" />
               <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No resources uploaded yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Materials;