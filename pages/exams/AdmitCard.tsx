
import React, { useRef, useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Download, Printer, ShieldCheck, GraduationCap, Info, AlertTriangle, FileText, ChevronRight, Loader2, Building2 } from 'lucide-react';
import { DataService } from '../../services/dataService';

const AdmitCard: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'regular' | 'backlog'>(
    (searchParams.get('type') as 'backlog') || 'regular'
  );
  const [backlogData, setBacklogData] = useState<any>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [assets, setAssets] = useState(DataService.getSystemAssets());
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchBacklog = async () => {
      if (user) {
        const data = await DataService.getBacklogRegistration(user.id);
        setBacklogData(data);
      }
    };
    fetchBacklog();
  }, [user]);

  const handlePrint = () => {
    window.print();
  };

  const regularSubjects = [
    { code: 'CS301', name: 'Software Engineering', date: 'Dec 12, 2024', time: '10:00 AM' },
    { code: 'CS302', name: 'Database Management Systems', date: 'Dec 14, 2024', time: '10:00 AM' },
    { code: 'CS303', name: 'Microprocessors', date: 'Dec 16, 2024', time: '10:00 AM' },
    { code: 'HU301', name: 'Values & Ethics', date: 'Dec 18, 2024', time: '10:00 AM' },
  ];

  const currentSubjects = activeTab === 'regular' 
    ? regularSubjects 
    : (backlogData?.selectedSubjects || []).map((s: any, i: number) => ({
        code: s.code,
        name: s.name,
        date: `Jan ${15 + i}, 2025`,
        time: '02:00 PM'
      }));

  const handleDownload = async () => {
    setIsDownloading(true);
    await new Promise(resolve => setTimeout(resolve, 1200));

    const content = `
${assets.universityName.toUpperCase()} - OFFICIAL HALL TICKET
----------------------------------------------
Candidate: ${user?.name?.toUpperCase()}
Enrollment: ${(user as any).enrollmentNo || 'UMU230012'}
Program: ${(user as any).program || 'B.Tech CSE'}
Cycle: ${activeTab === 'regular' ? 'Winter 2024 Regular' : 'Special Backlog 2025'}
Status: PROVISIONAL ELIGIBILITY
----------------------------------------------
PERMITTED SUBJECTS:
${currentSubjects.map((s: any) => `- ${s.code}: ${s.name} (${s.date} @ ${s.time})`).join('\n')}
----------------------------------------------
Digitally Verified: ${new Date().toLocaleString()}
Registrar Office, ${assets.universityName}.
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${assets.universityName.replace(/\s+/g, '_')}_AdmitCard.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    setIsDownloading(false);
  };

  return (
    <div className="p-8 animate-fade-in max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 print:hidden gap-6">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Examination Hall Ticket</h1>
                <p className="text-slate-500 font-medium">Session: Winter 2024 | Official ERP Output</p>
            </div>
            
            <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner">
                <button 
                  onClick={() => setActiveTab('regular')}
                  className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'regular' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
                >
                    Regular Exam
                </button>
                <button 
                  onClick={() => setActiveTab('backlog')}
                  className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'backlog' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-400'}`}
                >
                    Backlog Exam
                </button>
            </div>
        </div>

        <div className="flex space-x-3 mb-8 justify-end print:hidden">
            <button onClick={handlePrint} className="px-6 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-sm flex items-center hover:bg-slate-50 transition-all">
                <Printer size={16} className="mr-2" /> Print Admit Card
            </button>
            <button 
                onClick={handleDownload}
                disabled={isDownloading}
                className="px-6 py-3 bg-brand-600 text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-glow flex items-center hover:bg-brand-700 transition-all disabled:opacity-50"
            >
                {isDownloading ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Download size={16} className="mr-2" />}
                {isDownloading ? 'Generating...' : 'Download PDF'}
            </button>
        </div>

        {(activeTab === 'regular' || backlogData) && (
            <div ref={printRef} className="bg-white rounded-[40px] shadow-premium border border-slate-200 overflow-hidden relative print:shadow-none print:border-slate-800">
                <div className="p-8 lg:p-12 border-b-4 border-slate-900 flex flex-col md:flex-row items-center md:justify-between gap-8 bg-slate-50/50">
                    <div className="flex items-center space-x-6">
                        <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center text-white shadow-xl overflow-hidden p-2">
                            <img src={assets.logo} alt="Logo" className="w-full h-full object-contain brightness-0 invert" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{assets.universityName}</h2>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Office of the Controller of Examinations</p>
                        </div>
                    </div>
                    <div className="text-center md:text-right">
                        <h3 className={`text-lg font-black uppercase tracking-widest ${activeTab === 'backlog' ? 'text-brand-600' : 'text-slate-900'}`}>
                            {activeTab === 'backlog' ? 'Backlog Hall Ticket' : 'Official Hall Ticket'}
                        </h3>
                        <p className="text-sm font-bold text-slate-500 uppercase">{activeTab === 'backlog' ? 'Special Session 2025' : 'End Semester Exam - Winter 2024'}</p>
                    </div>
                </div>

                <div className="p-8 lg:p-12 bg-white flex flex-col lg:flex-row gap-12">
                    <div className="w-full lg:w-1/4 flex flex-col items-center">
                        <div className="w-48 h-56 bg-slate-50 border-2 border-slate-200 rounded-[32px] overflow-hidden shadow-inner mb-6 flex items-center justify-center p-2">
                            <img src={user?.avatar} className="w-full h-full object-cover rounded-[24px] grayscale" alt="Profile" />
                        </div>
                        <div className="w-48 h-12 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Sign Over Here</div>
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-y-10 gap-x-12">
                        {[
                            { label: 'Candidate Name', val: user?.name },
                            { label: 'Enrollment Number', val: (user as any).enrollmentNo || 'UMU230012' },
                            { label: 'Program', val: (user as any).program || 'B.Tech - Computer Science' },
                            { label: 'Exam Cycle', val: activeTab === 'regular' ? 'Regular ODD 2024' : 'Backlog Phase I' },
                            { label: 'Eligibility', val: 'PROVISIONAL' },
                        ].map((item, i) => (
                            <div key={i}>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
                                <p className="text-lg font-black text-slate-900 leading-tight uppercase">{item.val}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-8 lg:p-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-end gap-8 bg-slate-50/30 print:bg-white">
                    <div className="flex items-center space-x-3 text-emerald-600">
                        <ShieldCheck size={20} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Secure ERP Verified Document</span>
                    </div>
                    <div className="text-center">
                        <div className="w-48 h-16 bg-white border-2 border-slate-200 rounded-2xl mb-3 mx-auto flex items-center justify-center italic text-slate-300 font-serif text-xs">Digitally Signed</div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Registrar Office</p>
                    </div>
                </div>

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] rotate-[-25deg]">
                    <h1 className="text-9xl font-black uppercase">{assets.universityName}</h1>
                </div>
            </div>
        )}
    </div>
  );
};

export default AdmitCard;
