
import React, { useState } from 'react';
import { 
  Save, Search, Download, FileSpreadsheet, 
  Award, Edit3, CheckCircle, Info, Filter,
  ArrowRight, TrendingUp, AlertTriangle, BookMarked,
  LayoutGrid, List, CheckCircle2, MoreHorizontal, Database,
  ChevronDown, RefreshCw
} from 'lucide-react';
import { Button } from '../../components/Button';

interface MarksRow {
  id: string;
  name: string;
  enrollment: string;
  internal: number;
  practical: number;
  assignment: number;
  total: number;
}

const MarksEntry: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('Software Engineering');
  
  // POPULATED MOCK DATA
  const [marks, setMarks] = useState<MarksRow[]>([
    { id: '1', name: 'Aarav Gupta', enrollment: 'SHS7294031', internal: 28, practical: 18, assignment: 9, total: 55 },
    { id: '2', name: 'Ishita Roy', enrollment: 'SHS1029482', internal: 29, practical: 19, assignment: 10, total: 58 },
    { id: '3', name: 'Kabir Singh', enrollment: 'SHS8839201', internal: 15, practical: 12, assignment: 6, total: 33 },
    { id: '4', name: 'Meera Das', enrollment: 'SHS1122334', internal: 24, practical: 16, assignment: 8, total: 48 },
    { id: '5', name: 'Rahul Varma', enrollment: 'SHS9928374', internal: 22, practical: 14, assignment: 7, total: 43 },
  ]);

  const handleSync = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 1500);
  };

  const updateMark = (id: string, field: keyof MarksRow, val: string) => {
    const num = parseInt(val) || 0;
    setMarks(prev => prev.map(m => {
        if (m.id === id) {
            const updated = { ...m, [field]: num };
            updated.total = updated.internal + updated.practical + updated.assignment;
            return updated;
        }
        return m;
    }));
  };

  return (
    <div className="p-6 animate-fade-in max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">Assessment Matrix</h1>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Component Grading Control v4.8</p>
        </div>
        <div className="flex items-center space-x-3">
           <div className="relative">
              <select 
               value={selectedSubject} 
               onChange={(e) => setSelectedSubject(e.target.value)}
               className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer appearance-none pr-10 shadow-sm"
              >
                <option>Software Engineering</option>
                <option>Data Structures</option>
              </select>
              <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
           </div>
           <Button 
            onClick={handleSync} 
            isLoading={isLoading} 
            className={`h-10 px-8 rounded-xl text-[10px] border-none shadow-lg ${saved ? 'bg-emerald-600' : 'bg-slate-900'}`}
           >
              {saved ? <CheckCircle2 size={14} className="mr-2" /> : <Save size={14} className="mr-2" />}
              {saved ? 'SYNCED' : 'SYNC MATRIX'}
           </Button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
           <div className="relative w-72">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search Student ID..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-bold outline-none shadow-inner" 
              />
           </div>
           <div className="flex items-center space-x-4 text-[9px] font-black uppercase text-slate-400">
              <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-brand-500 mr-1.5"></div> Internal (30)</div>
              <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-indigo-500 mr-1.5"></div> Practical (20)</div>
              <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5"></div> Asst (10)</div>
           </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="bg-white border-b border-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        <th className="px-8 py-5 text-left">Candidate Identity</th>
                        <th className="px-8 py-5 text-center">INT. (30)</th>
                        <th className="px-8 py-5 text-center">PRC. (20)</th>
                        <th className="px-8 py-5 text-center">ASG. (10)</th>
                        <th className="px-8 py-5 text-center">TOTAL (60)</th>
                        <th className="px-8 py-5"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-[11px] font-bold">
                    {marks.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-8 py-4">
                                <p className="text-slate-900 font-black">{row.name}</p>
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{row.enrollment}</p>
                            </td>
                            <td className="px-8 py-4 text-center">
                                <input type="number" max="30" value={row.internal} onChange={e => updateMark(row.id, 'internal', e.target.value)} className="w-14 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-center font-black focus:ring-4 focus:ring-brand-500/10 outline-none" />
                            </td>
                            <td className="px-8 py-4 text-center">
                                <input type="number" max="20" value={row.practical} onChange={e => updateMark(row.id, 'practical', e.target.value)} className="w-14 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-center font-black focus:ring-4 focus:ring-brand-500/10 outline-none" />
                            </td>
                            <td className="px-8 py-4 text-center">
                                <input type="number" max="10" value={row.assignment} onChange={e => updateMark(row.id, 'assignment', e.target.value)} className="w-14 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-center font-black focus:ring-4 focus:ring-brand-500/10 outline-none" />
                            </td>
                            <td className="px-8 py-4 text-center">
                                <span className={`text-sm font-black ${row.total < 24 ? 'text-red-600' : 'text-slate-900'}`}>{row.total}</span>
                            </td>
                            <td className="px-8 py-4 text-right">
                                {row.total >= 24 ? <CheckCircle size={14} className="text-emerald-500 ml-auto" /> : <AlertTriangle size={14} className="text-red-500 ml-auto" />}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="p-5 bg-slate-50 border-t border-slate-100 text-center">
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Marks committed here will propagate to student result hub after administrative verification.</p>
        </div>
      </div>
    </div>
  );
};

export default MarksEntry;
