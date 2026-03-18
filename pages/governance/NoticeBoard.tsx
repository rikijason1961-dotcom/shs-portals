import React, { useState } from 'react';
import { Megaphone, Search, Filter, Calendar, ChevronRight, Pin, FileText } from 'lucide-react';

const NoticeBoard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const notices = [
    { id: 1, title: 'Guidelines for Winter Semester Examinations 2024', date: 'Oct 25, 2024', dept: 'Examination', pinned: true, category: 'URGENT' },
    { id: 2, title: 'Republic Day Cultural Event - Volunteers Wanted', date: 'Oct 22, 2024', dept: 'Student Council', pinned: true, category: 'EVENT' },
    { id: 3, title: 'Extension of Fee Payment Deadline with Late Fine', date: 'Oct 20, 2024', dept: 'Accounts', pinned: false, category: 'FINANCE' },
    { id: 4, title: 'Campus Placement Drive: Google Cloud Innovation', date: 'Oct 18, 2024', dept: 'Placement Cell', pinned: false, category: 'CAREERS' },
    { id: 5, title: 'Holiday Declaration - Chhath Puja Holidays', date: 'Oct 15, 2024', dept: 'Registrar', pinned: false, category: 'GENERAL' },
  ];

  const filtered = notices.filter(n => n.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-8 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Digital Notice Board</h1>
          <p className="text-slate-500 font-medium">Official announcements and university circulars.</p>
        </div>
        <div className="flex items-center space-x-3">
           <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search announcements..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-brand-500/5 focus:border-brand-500 w-64 lg:w-80" 
              />
           </div>
           <button className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-900 shadow-sm transition-colors">
              <Filter size={20} />
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filtered.map((n) => (
          <div key={n.id} className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm hover:border-brand-400 transition-all group cursor-pointer relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="flex items-start space-x-6">
                    <div className={`p-4 rounded-2xl flex items-center justify-center transition-colors ${n.pinned ? 'bg-brand-600 text-white' : 'bg-slate-50 text-slate-400'}`}>
                        {n.pinned ? <Pin size={24} /> : <Megaphone size={24} />}
                    </div>
                    <div>
                        <div className="flex items-center space-x-3 mb-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{n.dept}</span>
                            <span className={`px-2.5 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-[0.2em] ${n.category === 'URGENT' ? 'bg-red-50 text-red-500 border border-red-100' : 'bg-brand-50 text-brand-600 border border-brand-100'}`}>{n.category}</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight leading-tight group-hover:text-brand-600 transition-colors">{n.title}</h3>
                        <div className="flex items-center text-xs font-bold text-slate-400 mt-3">
                            <Calendar size={14} className="mr-2" /> Published on {n.date}
                        </div>
                    </div>
                </div>
                <div className="flex items-center space-x-4 ml-auto md:ml-0">
                    <button className="flex items-center px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-600 hover:text-white transition-all">
                        <FileText size={14} className="mr-2" /> Read Full
                    </button>
                    <ChevronRight size={20} className="text-slate-200 group-hover:text-brand-400 transition-colors" />
                </div>
            </div>
            {/* Background pattern for urgent notices */}
            {n.category === 'URGENT' && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-[60px] rounded-full -mr-16 -mt-16"></div>
            )}
          </div>
        ))}
      </div>
      
      <div className="mt-12 text-center">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">End of announcements for academic session 2024</p>
      </div>
    </div>
  );
};

export default NoticeBoard;