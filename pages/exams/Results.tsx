import React, { useState, useEffect } from 'react';
import { Trophy, Award, FileText, ChevronRight, BarChart3, Download, Search, CheckCircle2 } from 'lucide-react';
import { DataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';

const Results: React.FC = () => {
  const { user } = useAuth();
  const [publishedResults, setPublishedResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    // Attempt to filter by user program if available
    const program = (user as any)?.program;
    const data = await DataService.getResults(program);
    setPublishedResults(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('umu_data_update', loadData);
    return () => window.removeEventListener('umu_data_update', loadData);
  }, [user]);

  const semesters = [
    { sem: 'Semester V', sgpa: '8.4', result: 'PASS', date: 'Sept 2024' },
    { sem: 'Semester IV', sgpa: '8.7', result: 'PASS', date: 'Jan 2024' },
    { sem: 'Semester III', sgpa: '7.9', result: 'PASS', date: 'Sept 2023' },
  ];

  const currentMarks = [
    { subject: 'Data Structures', internal: '28/30', practical: '18/20', total: '46/50' },
    { subject: 'Software Engineering', internal: '25/30', practical: '19/20', total: '44/50' },
    { subject: 'DBMS', internal: '29/30', practical: '20/20', total: '49/50' },
  ];

  return (
    <div className="p-8 animate-fade-in max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Examination Results</h1>
          <p className="text-slate-500 font-medium">Academic performance and historical records.</p>
        </div>
        <div className="bg-brand-600 text-white p-6 rounded-3xl shadow-premium flex items-center space-x-6">
           <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Current CGPA</p>
              <p className="text-4xl font-black">8.65</p>
           </div>
           <Award size={48} className="opacity-20" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           {/* Official Published Results Section */}
           <div className="bg-slate-900 rounded-[40px] border border-slate-800 shadow-2xl p-10 text-white relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-10">
                   <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center">
                      <FileText size={18} className="mr-2 text-brand-400" /> Official Published Marksheets
                   </h3>
                   <div className="flex items-center space-x-2 text-[8px] font-black text-brand-400 uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      Real-time Feed
                   </div>
                </div>
                
                {isLoading ? (
                  <div className="py-10 text-center text-slate-500 font-bold uppercase tracking-widest text-xs animate-pulse">Syncing with Controller Hub...</div>
                ) : (
                  <div className="space-y-4">
                    {publishedResults.map((res) => (
                      <div key={res.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-all group">
                         <div className="flex items-center space-x-5 mb-4 md:mb-0">
                            <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                               <Download size={22} />
                            </div>
                            <div>
                               <h4 className="font-black text-slate-100 text-lg leading-tight tracking-tight">{res.title}</h4>
                               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">{res.program} • Semester {res.semester} • {res.date}</p>
                            </div>
                         </div>
                         <button className="px-8 py-3 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-400 hover:text-slate-900 transition-all shadow-xl active:scale-95 flex items-center justify-center">
                            Download PDF <Download size={14} className="ml-2" />
                         </button>
                      </div>
                    ))}
                    {publishedResults.length === 0 && (
                      <div className="py-10 text-center border-2 border-dashed border-white/5 rounded-[32px]">
                         <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">No official results published for your program yet.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 blur-[100px] rounded-full -mr-20 -mt-20"></div>
           </div>

           <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-10">
              <h3 className="text-sm font-black text-slate-900 mb-10 flex items-center">
                 <BarChart3 size={18} className="mr-2 text-brand-600" /> Internal Marks & Assessment
              </h3>
              <div className="space-y-4">
                 {currentMarks.map((mark, i) => (
                    <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-[28px] hover:bg-slate-100 transition-colors group">
                       <div>
                          <p className="font-black text-slate-900">{mark.subject}</p>
                          <div className="flex space-x-6 mt-2">
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Internal: <span className="text-slate-600 font-black">{mark.internal}</span></span>
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Practical: <span className="text-slate-600 font-black">{mark.practical}</span></span>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-2xl font-black text-brand-600 tracking-tighter">{mark.total}</p>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-8">
              <h3 className="text-sm font-black text-slate-900 mb-8 flex items-center">
                <CheckCircle2 size={18} className="mr-2 text-emerald-500" /> Passed Semesters
              </h3>
              <div className="space-y-4">
                 {semesters.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-5 border border-slate-100 rounded-3xl group hover:border-slate-900 transition-all cursor-pointer">
                       <div>
                          <p className="text-xs font-black text-slate-900 uppercase tracking-widest">{s.sem}</p>
                          <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">{s.date}</p>
                       </div>
                       <div className="flex items-center space-x-4">
                          <div className="text-right">
                             <p className="text-sm font-black text-slate-900">{s.sgpa}</p>
                             <p className="text-[9px] font-black text-emerald-500 uppercase">{s.result}</p>
                          </div>
                          <ChevronRight size={16} className="text-slate-200 group-hover:text-slate-900" />
                       </div>
                    </div>
                 ))}
              </div>
              <button className="w-full mt-10 py-5 bg-slate-900 text-white rounded-3xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center">
                 <FileText size={16} className="mr-2" /> Consolidated Transcript
              </button>
           </div>

           <div className="p-8 bg-brand-50 rounded-[40px] border border-brand-100">
              <h4 className="text-[10px] font-black text-brand-600 uppercase tracking-[0.2em] mb-4">Support</h4>
              <p className="text-xs font-bold text-brand-900 leading-relaxed uppercase">For any discrepancy in published results, please contact the Office of Controller of Examinations within 7 business days.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Results;