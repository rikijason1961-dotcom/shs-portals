
import React, { useState, useEffect } from 'react';
import { 
  Users, Search, CheckCircle, XCircle, Clock, 
  ChevronRight, Save, UserCheck, UserX, AlertCircle,
  Timer, UsersRound, CalendarCheck, Zap, MoreHorizontal,
  ChevronDown, Filter, RefreshCw
} from 'lucide-react';
import { Button } from '../../components/Button';
import { DataService } from '../../services/dataService';

interface StudentRow {
  id: string;
  name: string;
  enrollment: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  percentage: number;
  avatar: string;
}

const AttendanceControl: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState('Software Engineering');
  const [isLoading, setIsLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // FIXED: Populated with initial roster to prevent blank screen
  const [students, setStudents] = useState<StudentRow[]>([
    { id: '1', name: 'Aarav Gupta', enrollment: 'SHS7294031', status: 'PRESENT', percentage: 88, avatar: 'https://i.pravatar.cc/150?u=1' },
    { id: '2', name: 'Ishita Roy', enrollment: 'SHS1029482', status: 'PRESENT', percentage: 92, avatar: 'https://i.pravatar.cc/150?u=2' },
    { id: '3', name: 'Kabir Singh', enrollment: 'SHS8839201', status: 'ABSENT', percentage: 64, avatar: 'https://i.pravatar.cc/150?u=3' },
    { id: '4', name: 'Meera Das', enrollment: 'SHS1122334', status: 'PRESENT', percentage: 76, avatar: 'https://i.pravatar.cc/150?u=4' },
    { id: '5', name: 'Rahul Varma', enrollment: 'SHS9928374', status: 'LATE', percentage: 82, avatar: 'https://i.pravatar.cc/150?u=5' },
    { id: '6', name: 'Sneha Rao', enrollment: 'SHS4455667', status: 'PRESENT', percentage: 85, avatar: 'https://i.pravatar.cc/150?u=6' },
    { id: '7', name: 'Vikram Jha', enrollment: 'SHS7733221', status: 'ABSENT', percentage: 55, avatar: 'https://i.pravatar.cc/150?u=7' },
    { id: '8', name: 'Ananya Solanki', enrollment: 'SHS6655443', status: 'PRESENT', percentage: 94, avatar: 'https://i.pravatar.cc/150?u=8' },
  ]);

  const subjects = ['Software Engineering', 'Data Structures', 'DBMS', 'Microprocessors'];

  const toggleStatus = (id: string, status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status } : s));
  };

  const markAllPresent = () => {
    setStudents(prev => prev.map(s => ({ ...s, status: 'PRESENT' })));
  };

  const handleSave = async () => {
    setIsLoading(true);
    const records = students.map(s => ({
      studentId: s.id,
      studentName: s.name,
      subject: selectedSubject,
      status: s.status,
      date: new Date().toISOString()
    }));
    
    await DataService.markAttendance(records);
    setIsLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.enrollment.includes(searchTerm)
  );

  const presentCount = students.filter(s => s.status === 'PRESENT' || s.status === 'LATE').length;
  const ratio = Math.round((presentCount / students.length) * 100);

  return (
    <div className="p-5 animate-fade-in max-w-7xl mx-auto space-y-5">
      {/* Compact Header */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/5 border border-white/10 text-brand-400 rounded-full text-[8px] font-black uppercase tracking-widest mb-2">
              <div className="w-1 h-1 bg-brand-500 rounded-full animate-pulse"></div>
              <span>Session Log Control</span>
            </div>
            <h1 className="text-xl font-black tracking-tight uppercase">{selectedSubject}</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Batch: 2023-27 • Section A • Morning Slot</p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative">
               <select 
                value={selectedSubject} 
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer appearance-none pr-10"
               >
                 {subjects.map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
               </select>
               <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
            
            <Button 
              onClick={handleSave} 
              isLoading={isLoading} 
              className={`h-10 px-6 rounded-xl text-[10px] shadow-lg ${saved ? 'bg-emerald-600' : 'bg-brand-600'}`}
            >
              {saved ? <CheckCircle size={14} className="mr-2" /> : <Save size={14} className="mr-2" />}
              {saved ? 'SYNCED' : 'SYNC LOGS'}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Total Present</p>
                <h4 className="text-2xl font-black text-slate-900">{presentCount}</h4>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><UserCheck size={20} /></div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Presence Rate</p>
                <h4 className="text-2xl font-black text-brand-600">{ratio}%</h4>
              </div>
              <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center"><Zap size={20} /></div>
          </div>
          <div className="md:col-span-2 bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Efficiency Tool</p>
                <p className="text-[9px] text-slate-500 font-medium uppercase mt-0.5">Bulk update all records to 'Present'</p>
              </div>
              <button onClick={markAllPresent} className="px-5 py-2 bg-white border border-slate-200 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-sm">Mark All Present</button>
          </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
           <div className="relative w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search Identity..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-bold outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" 
              />
           </div>
           <div className="flex items-center space-x-2">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Showing {filteredStudents.length} Students</span>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-white border-b border-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4 text-left">Student Profile</th>
                <th className="px-6 py-4 text-center">Enrollment</th>
                <th className="px-6 py-4 text-center">Agg. Log</th>
                <th className="px-6 py-4 text-center">Attendance Status</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredStudents.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-3">
                    <div className="flex items-center space-x-3">
                      <img src={s.avatar} className="w-8 h-8 rounded-lg border border-slate-100 object-cover" alt="" />
                      <div>
                        <p className="text-[11px] font-black text-slate-900 leading-none">{s.name}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Computer Science</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <span className="text-[10px] font-black text-slate-600">{s.enrollment}</span>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <span className={`text-[10px] font-black ${s.percentage < 75 ? 'text-red-500' : 'text-emerald-600'}`}>{s.percentage}%</span>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-center space-x-1">
                      {[
                        { id: 'PRESENT', label: 'P', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
                        { id: 'LATE', label: 'L', color: 'bg-orange-50 text-orange-600 border-orange-100' },
                        { id: 'ABSENT', label: 'A', color: 'bg-red-50 text-red-600 border-red-100' }
                      ].map(type => (
                        <button
                          key={type.id}
                          onClick={() => toggleStatus(s.id, type.id as any)}
                          className={`w-8 h-8 rounded-lg text-[9px] font-black transition-all border ${s.status === type.id ? type.color + ' shadow-sm' : 'bg-slate-50 text-slate-300 border-transparent hover:bg-slate-100'}`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button className="p-1.5 text-slate-300 hover:text-slate-900 transition-colors"><MoreHorizontal size={14} /></button>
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

export default AttendanceControl;
