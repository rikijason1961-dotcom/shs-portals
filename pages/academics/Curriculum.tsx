import React, { useState, useEffect } from 'react';
import { Book, Download, FileText, CheckCircle2, ListChecks, GraduationCap, Clock, ShieldCheck, HelpCircle } from 'lucide-react';
import { DataService, AVAILABLE_SUBJECTS } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { RegistrationStatus } from '../../types';

const Curriculum: React.FC = () => {
  const { user } = useAuth();
  const [registration, setRegistration] = useState<any>(null);

  useEffect(() => {
    const loadReg = async () => {
        if (user) {
            const reg = await DataService.getStudentRegistration(user.id);
            setRegistration(reg);
        }
    };
    loadReg();
  }, [user]);

  const courses = AVAILABLE_SUBJECTS.map(s => {
    const isRegistered = registration?.selectedSubjects.includes(s.code);
    const regStatus = isRegistered ? registration.status : 'NOT_SELECTED';
    
    return {
        ...s,
        regStatus,
        status: s.code === 'CS304' || s.code === 'HU301' ? 'COMPLETED' : 'PENDING'
    };
  });

  return (
    <div className="p-8 animate-fade-in max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Degree Curriculum</h1>
          <p className="text-slate-500 font-medium">B.Tech - Computer Science & Engineering (2021-25)</p>
        </div>
        <button className="flex items-center px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all">
          <Download size={16} className="mr-2" /> Download Full Scheme
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mr-4">
                <Book size={24} />
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Credits</p>
                <p className="text-2xl font-black text-slate-900">160</p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mr-4">
                <CheckCircle2 size={24} />
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Earned Credits</p>
                <p className="text-2xl font-black text-slate-900">92</p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mr-4">
                <GraduationCap size={24} />
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Session Status</p>
                <p className="text-xl font-black text-slate-900">{registration?.status || 'AWAITING REG'}</p>
            </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 shadow-premium overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Semester VI - Academic Audit</h3>
            <div className="flex space-x-2">
                <span className="px-4 py-1.5 bg-brand-600 text-white rounded-full text-[10px] font-black uppercase">Active Session</span>
            </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="bg-white border-b border-slate-50">
                        <th className="p-8 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject Code</th>
                        <th className="p-8 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Title</th>
                        <th className="p-8 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Credits</th>
                        <th className="p-8 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Reg. Status</th>
                        <th className="p-8 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Completion</th>
                        <th className="p-8"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {courses.map((c, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors group">
                            <td className="p-8 font-black text-slate-900">{c.code}</td>
                            <td className="p-8">
                                <p className="font-bold text-slate-700">{c.name}</p>
                                <p className="text-[8px] font-black text-slate-400 uppercase mt-1 tracking-widest">{c.type}</p>
                            </td>
                            <td className="p-8 text-center font-black text-brand-600">{c.credits}</td>
                            <td className="p-8 text-center">
                                <div className="flex justify-center">
                                    {c.regStatus === RegistrationStatus.APPROVED ? (
                                        <div className="flex items-center text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100">
                                            <ShieldCheck size={12} className="mr-1.5" />
                                            <span className="text-[9px] font-black uppercase">Approved</span>
                                        </div>
                                    ) : c.regStatus === RegistrationStatus.PENDING ? (
                                        <div className="flex items-center text-orange-600 bg-orange-50 px-3 py-1 rounded-lg border border-orange-100">
                                            <Clock size={12} className="mr-1.5" />
                                            <span className="text-[9px] font-black uppercase">Pending</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center text-slate-400 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
                                            <HelpCircle size={12} className="mr-1.5" />
                                            <span className="text-[9px] font-black uppercase">Not Selected</span>
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td className="p-8 text-center">
                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${c.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                    {c.status}
                                </span>
                            </td>
                            <td className="p-8 text-right">
                                <button className="p-2 text-slate-300 group-hover:text-brand-600 transition-colors" title="Download Syllabus">
                                    <FileText size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Curriculum;