import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle, XCircle, Search, Filter, BookOpen, User, ArrowRight, Eye, ClipboardCheck, Clock } from 'lucide-react';
import { Button } from '../../components/Button';
import { DataService } from '../../services/dataService';
import { SemesterRegistration as IReg, RegistrationStatus } from '../../types';

const RegistrationApprovals: React.FC = () => {
  const [pendingRegs, setPendingRegs] = useState<IReg[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    const regs = await DataService.getPendingRegistrations();
    setPendingRegs(regs);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('umu_reg_update', loadData);
    return () => window.removeEventListener('umu_reg_update', loadData);
  }, []);

  const handleApprove = async (studentId: string) => {
    setProcessingId(studentId);
    await DataService.approveRegistration(studentId);
    setProcessingId(null);
    loadData();
  };

  const handleReject = async (studentId: string) => {
    if (window.confirm('Are you sure you want to reject this registration?')) {
      setProcessingId(studentId);
      await DataService.rejectRegistration(studentId);
      setProcessingId(null);
      loadData();
    }
  };

  return (
    <div className="p-8 animate-fade-in max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Academic Approvals</h1>
          <p className="text-slate-500 font-medium">Verify student subject choices and activate attendance logging.</p>
        </div>
        <div className="flex items-center space-x-3">
           <div className="bg-white border border-slate-200 px-5 py-3 rounded-2xl flex items-center space-x-3 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{pendingRegs.length} REQUESTS QUEUED</span>
           </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 shadow-premium overflow-hidden min-h-[400px]">
         <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/30">
            <div className="relative flex-1 max-w-md">
               <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
               <input type="text" placeholder="Search enrollment number..." className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-slate-900/5" />
            </div>
            <button className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-900 transition-colors shadow-sm">
               <Filter size={18} />
            </button>
         </div>

         {isLoading ? (
           <div className="py-20 text-center text-slate-400 font-black uppercase tracking-widest text-xs animate-pulse">Syncing with Central Registry...</div>
         ) : (
           <div className="overflow-x-auto">
              <table className="w-full">
                 <thead>
                    <tr className="bg-white">
                       <th className="px-10 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity</th>
                       <th className="px-10 py-6 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Sem</th>
                       <th className="px-10 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Subjects</th>
                       <th className="px-10 py-6 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Submitted</th>
                       <th className="px-10 py-6"></th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {pendingRegs.map((reg) => (
                       <tr key={reg.studentId} className={`hover:bg-slate-50 transition-colors ${processingId === reg.studentId ? 'opacity-50' : ''}`}>
                          <td className="px-10 py-7">
                             <div className="flex items-center space-x-4">
                                <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400">
                                   {reg.studentName.charAt(0)}
                                </div>
                                <div>
                                   <p className="text-sm font-black text-slate-900 leading-none">{reg.studentName}</p>
                                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">{reg.enrollmentNo}</p>
                                </div>
                             </div>
                          </td>
                          <td className="px-10 py-7 text-center font-black text-slate-600">{reg.semester}</td>
                          <td className="px-10 py-7">
                             <div className="flex flex-wrap gap-1.5 max-w-sm">
                                {reg.selectedSubjects.map(s => (
                                   <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[8px] font-black uppercase">{s}</span>
                                ))}
                             </div>
                          </td>
                          <td className="px-10 py-7 text-center">
                             <div className="flex flex-col items-center">
                                <span className="text-[9px] font-black text-slate-900 uppercase">{new Date(reg.submittedAt).toLocaleDateString()}</span>
                                <span className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">{new Date(reg.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                             </div>
                          </td>
                          <td className="px-10 py-7 text-right">
                             <div className="flex items-center justify-end space-x-3">
                                <button 
                                  onClick={() => handleApprove(reg.studentId)}
                                  disabled={!!processingId}
                                  className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all flex items-center"
                                >
                                   <ShieldCheck size={14} className="mr-1.5" /> Approve
                                </button>
                                <button 
                                  onClick={() => handleReject(reg.studentId)}
                                  disabled={!!processingId}
                                  className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                >
                                   <XCircle size={20} />
                                </button>
                             </div>
                          </td>
                       </tr>
                    ))}
                    {pendingRegs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-[10px]">No pending registrations in the queue.</td>
                      </tr>
                    )}
                 </tbody>
              </table>
           </div>
         )}
      </div>
    </div>
  );
};

export default RegistrationApprovals;