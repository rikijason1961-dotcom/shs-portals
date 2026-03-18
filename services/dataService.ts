
import { doc, getDoc, setDoc, onSnapshot, updateDoc, enableNetwork, disableNetwork } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, FIREBASE_READY } from './firebase';
import { UserRole, Student, RegistrationStatus } from '../types';
import { MOCK_USERS } from './mockData';

const DB_NAME = 'UMU_ERP_PERSISTENT_V1';
let _isSyncingInternally = false;

// Fix: Exporting AVAILABLE_SUBJECTS as required by academic components
export const AVAILABLE_SUBJECTS = [
  { code: 'CS301', name: 'Software Engineering', credits: 4, type: 'CORE' },
  { code: 'CS302', name: 'Database Management Systems', credits: 4, type: 'CORE' },
  { code: 'CS303', name: 'Microprocessors & Interfacing', credits: 4, type: 'CORE' },
  { code: 'CS304', name: 'Artificial Intelligence', credits: 3, type: 'ELECTIVE' },
  { code: 'CS305', name: 'Cloud Computing', credits: 3, type: 'ELECTIVE' },
  { code: 'HU301', name: 'Values & Ethics', credits: 2, type: 'HUMANITY' },
  { code: 'HU302', name: 'Entrepreneurship Skills', credits: 2, type: 'HUMANITY' },
];

const INITIAL_DATABASE = {
  lastUpdated: 0,
  assets: {
    universityName: "Usha Martin University",
    universityAbbreviation: "UMU",
    logo: "https://ui-avatars.com/api/?name=UMU&background=003d7c&color=fff",
    loginImage: "https://images.unsplash.com/photo-1541339907198-e08756ebafe3?auto=format&fit=crop&q=80&w=1600",
    admissionImage: "https://images.unsplash.com/photo-1523050853064-9a48919f187d?auto=format&fit=crop&q=80&w=1600",
    aboutImage: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1600",
    currentSemester: 'ODD 2024-25',
    passingMarks: 40,
    minAttendance: 75,
    jobs: [
        { id: 1, title: 'Assistant Professor (CSE)', dept: 'Computer Science', category: 'ACADEMIC', type: 'Full-Time', salary: '₹8.4L - ₹12L', desc: 'Seeking experts in AI/ML and Cloud Computing for undergraduate teaching and research mentorship.' },
        { id: 2, title: 'Cloud Infrastructure Lead', dept: 'IT Operations', category: 'TECHNICAL', type: 'Full-Time', salary: '₹12L - ₹18L', desc: 'Manage university cloud infrastructure (GCP/AWS) and ERP systems.' },
        { id: 3, title: 'Admissions Counselor', dept: 'Admissions', category: 'ADMIN', type: 'Full-Time', salary: '₹4.5L - ₹6.5L', desc: 'Guide prospective students through the enrollment process.' }
    ]
  },
  users: MOCK_USERS,
  validAdmissionIds: ['SHS1234567'],
  notices: [],
  courses: AVAILABLE_SUBJECTS,
  feesConfig: [
    { id: 'tuition', label: 'Tuition Fee', amount: 45000 },
    { id: 'hostel', label: 'Hostel & Mess', amount: 32000 },
    { id: 'exam', label: 'Examination Fee', amount: 2500 },
    { id: 'transport', label: 'Transport', amount: 12000 }
  ],
  registrations: [],
  backlogRegistrations: [],
  assignments: [
    { id: 'asg_1', title: 'Data Structures Implementation', subject: 'Data Structures', deadline: '2024-11-15', status: 'ACTIVE', faculty: 'Dr. Rajesh' },
    { id: 'asg_2', title: 'ER Diagram Project', subject: 'DBMS', deadline: '2024-11-20', status: 'PENDING', faculty: 'Dr. Anita' }
  ],
  materials: [
    { id: 'mat_1', title: 'Software Engineering Basics', subject: 'Software Engineering', type: 'PDF', size: '1.2 MB', date: '2024-10-20' },
    { id: 'mat_2', title: 'Cloud Architecture Principles', subject: 'Cloud Computing', type: 'VIDEO', duration: '45 mins', date: '2024-10-25' }
  ],
  results: [],
  attendance: {}
};

export const Database = {
  get: () => {
    const local = localStorage.getItem(DB_NAME);
    if (!local) {
      const dbWithTime = { ...INITIAL_DATABASE, lastUpdated: Date.now() };
      localStorage.setItem(DB_NAME, JSON.stringify(dbWithTime));
      return dbWithTime;
    }
    try {
      const parsed = JSON.parse(local);
      return { 
        ...INITIAL_DATABASE, 
        ...parsed, 
        assets: { ...INITIAL_DATABASE.assets, ...(parsed.assets || {}) },
        users: parsed.users || MOCK_USERS
      };
    } catch (e) {
      return INITIAL_DATABASE;
    }
  },
  save: (db: any) => {
    try {
      const dbWithTime = { ...db, lastUpdated: Date.now() };
      localStorage.setItem(DB_NAME, JSON.stringify(dbWithTime));
      
      window.dispatchEvent(new Event('umu_data_update'));
      window.dispatchEvent(new Event('umu_assets_update'));
      window.dispatchEvent(new Event('storage_update'));
      window.dispatchEvent(new Event('umu_reg_update'));
    } catch (e) {
      console.error("Critical: Local Storage Save Failed. The database might be too large.", e);
      alert("System Error: Local Storage is full. Please try uploading smaller images or clearing your browser cache.");
      throw e;
    }
  }
};

// Firestore Sync Listener - Protects Local Changes
let _unsubscribe: (() => void) | null = null;
let _hasEncounteredFatalError = localStorage.getItem('umu_firebase_fatal_error') === 'true';

const startCloudListener = () => {
  if (!FIREBASE_READY || _hasEncounteredFatalError) {
    if (_hasEncounteredFatalError) {
      disableNetwork(db);
      console.info("Cloud Sync is suspended due to a previously detected missing database. Use 'Institutional Architect' to retry.");
    }
    return;
  }
  
  const configDocRef = doc(db, 'system', 'config');
  _unsubscribe = onSnapshot(configDocRef, 
    (docSnap) => {
      // Clear fatal error if we successfully get a snapshot
      if (_hasEncounteredFatalError) {
        _hasEncounteredFatalError = false;
        localStorage.removeItem('umu_firebase_fatal_error');
      }
      
      if (_isSyncingInternally) return;
      if (docSnap.exists()) {
        const cloudData = docSnap.data();
        const localData = Database.get();
        
        if ((cloudData.lastUpdated || 0) > (localData.lastUpdated || 0)) {
            localStorage.setItem(DB_NAME, JSON.stringify(cloudData));
            window.dispatchEvent(new Event('umu_data_update'));
            window.dispatchEvent(new Event('umu_assets_update'));
        }
      }
    },
    (error) => {
      if (error.code === 'not-found') {
        _hasEncounteredFatalError = true;
        localStorage.setItem('umu_firebase_fatal_error', 'true');
        disableNetwork(db).catch(() => {}); // Stop retries
        if (_unsubscribe) {
          _unsubscribe();
          _unsubscribe = null;
        }
        console.warn("Firestore Database '(default)' not found. Ensure you have created a Firestore database in 'NATIVE MODE' (not Datastore mode) in the Google Cloud Console.");
        window.dispatchEvent(new CustomEvent('umu_firebase_error', { detail: { code: 'not-found' } }));
      } else {
        console.warn("Firestore snapshot listener failed (likely permission denied). Falling back to local mode.", error);
      }
    }
  );
};

startCloudListener();

export const DataService = {
  Database,
  getSystemAssets: () => Database.get().assets,
  
  getAllUsers: () => Database.get().users,
  
  deleteUser: async (id: string) => {
    const db = Database.get();
    db.users = db.users.filter((u: any) => u.id !== id);
    Database.save(db);
    await DataService.syncToCloud();
  },

  updateUser: async (id: string, data: any) => {
    const db = Database.get();
    const idx = db.users.findIndex((u: any) => u.id === id);
    if (idx > -1) {
      db.users[idx] = { ...db.users[idx], ...data };
      Database.save(db);
      await DataService.syncToCloud();
    }
  },

  createProvisionalStudent: async (admissionId: string, formData: any) => {
    console.log("Creating provisional student:", admissionId);
    const dbData = Database.get();
    const normalizedId = admissionId.trim().toUpperCase();
    
    if (!dbData.validAdmissionIds) dbData.validAdmissionIds = [];
    if (!dbData.validAdmissionIds.includes(normalizedId)) {
      dbData.validAdmissionIds.push(normalizedId);
    }

    const provisionalStudent: Student = {
      id: `std_prov_${Date.now()}`,
      name: formData.fullName,
      email: formData.email,
      role: UserRole.STUDENT,
      studentId: `APP-${normalizedId}`,
      enrollmentNo: normalizedId,
      program: formData.course1 || formData.program,
      semester: 1,
      batch: '2026-30',
      cgpa: 0,
      attendance: 0,
      feesDue: 0,
      status: 'PROVISIONAL',
      avatar: formData.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.fullName)}&background=random`,
      admissionData: formData
    };

    dbData.users = dbData.users.filter((u: any) => u.email.toLowerCase() !== formData.email.toLowerCase());
    dbData.users.push(provisionalStudent);
    
    Database.save(dbData);
    
    // Background sync - don't block the UI
    DataService.syncToCloud().catch(err => {
      console.warn("Background cloud sync failed for admission:", admissionId, err);
    });
    
    return true;
  },

  isValidEnrollment: (enrollmentNo: string) => {
    const db = Database.get();
    const normalized = enrollmentNo.trim().toUpperCase();
    return (db.validAdmissionIds || []).includes(normalized);
  },

  isDatabaseMissing: () => _hasEncounteredFatalError,

  syncToCloud: async (isManual = false) => {
    if (!FIREBASE_READY) return { success: true, mode: 'LOCAL' };
    
    // Only reset fatal error state if user manually triggers sync from UI
    if (_hasEncounteredFatalError && isManual) {
      _hasEncounteredFatalError = false;
      localStorage.removeItem('umu_firebase_fatal_error');
      startCloudListener();
    }

    if (_hasEncounteredFatalError) return { success: false, mode: 'LOCAL_ONLY', error: 'DATABASE_NOT_FOUND' };

    _isSyncingInternally = true;
    
    // Create a timeout promise to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("CLOUD_SYNC_TIMEOUT")), 8000)
    );

    const syncTask = (async () => {
      try {
        await enableNetwork(db).catch(() => {}); // Don't block if already enabled or failing
        const dbData = Database.get();
        const syncTime = Date.now();
        const finalConfig = { ...dbData, lastUpdated: syncTime };
        
        await setDoc(doc(db, 'system', 'config'), finalConfig);
        localStorage.setItem(DB_NAME, JSON.stringify(finalConfig));
        
        // If we got here, the database exists and we are connected
        if (_hasEncounteredFatalError) {
          _hasEncounteredFatalError = false;
          localStorage.removeItem('umu_firebase_fatal_error');
        }
        
        return { success: true, mode: 'CLOUD' };
      } catch (err: any) {
        if (err.code === 'permission-denied') {
          console.warn("Cloud Sync disabled: Permission denied. Please check Firestore security rules.");
          return { success: false, mode: 'LOCAL_ONLY', error: 'PERMISSION_DENIED' };
        }
        if (err.code === 'not-found') {
          _hasEncounteredFatalError = true;
          localStorage.setItem('umu_firebase_fatal_error', 'true');
          await disableNetwork(db).catch(() => {});
          console.warn("Cloud Sync disabled: Database not found. Ensure you created Firestore in 'NATIVE MODE'.");
          return { success: false, mode: 'LOCAL_ONLY', error: 'DATABASE_NOT_FOUND' };
        }
        throw err; // Let timeout or outer catch handle other errors
      }
    })();

    try {
      return await (Promise.race([syncTask, timeoutPromise]) as Promise<any>);
    } catch (err: any) {
      if (err.message === 'CLOUD_SYNC_TIMEOUT') {
        console.warn("Cloud Sync timed out. Operating in local-first mode.");
        return { success: false, mode: 'LOCAL_ONLY', error: 'TIMEOUT' };
      }
      console.error("Cloud Sync Error:", err);
      return { success: false, mode: 'LOCAL_ONLY', error: err.message };
    } finally {
      _isSyncingInternally = false;
    }
  },

  getNotices: async (role: UserRole) => Database.get().notices.filter((n: any) => n.targetRoles.includes(role)),
  
  addNotice: async (notice: any) => {
    const db = Database.get();
    db.notices.push({ id: `n_${Date.now()}`, ...notice, date: new Date().toISOString().split('T')[0] });
    Database.save(db);
    await DataService.syncToCloud();
  },

  deleteNotice: async (id: string) => {
    const db = Database.get();
    db.notices = db.notices.filter((n: any) => n.id !== id);
    Database.save(db);
    await DataService.syncToCloud();
  },
  
  getStudentRegistration: async (studentId: string) => Database.get().registrations.find((r: any) => r.studentId === studentId) || null,
  getStudentAttendance: async (studentId: string) => Database.get().attendance[studentId] || {},
  getSubjects: () => Database.get().courses,
  addSubject: async (subject: any) => {
    const db = Database.get();
    db.courses.push({ id: `c_${Date.now()}`, ...subject });
    Database.save(db);
    await DataService.syncToCloud();
  },
  deleteSubject: async (code: string) => {
    const db = Database.get();
    db.courses = db.courses.filter((c: any) => c.code !== code);
    Database.save(db);
    await DataService.syncToCloud();
  },
  getFeesConfig: () => Database.get().feesConfig,
  updateFeesConfig: async (config: any[]) => {
    const db = Database.get();
    db.feesConfig = config;
    Database.save(db);
    await DataService.syncToCloud();
  },
  getResults: async (program?: string) => {
    const db = Database.get();
    return program ? db.results.filter((r: any) => r.program === program) : db.results;
  },
  uploadResult: async (data: any) => {
    const db = Database.get();
    db.results.push({ id: `res_${Date.now()}`, ...data, date: new Date().toISOString().split('T')[0] });
    Database.save(db);
    await DataService.syncToCloud();
  },
  deleteResult: async (id: string) => {
    const db = Database.get();
    db.results = db.results.filter((r: any) => r.id !== id);
    Database.save(db);
    await DataService.syncToCloud();
  },
  submitRegistration: async (data: any) => {
    const db = Database.get();
    db.registrations = db.registrations.filter((r: any) => r.studentId !== data.studentId);
    db.registrations.push({ ...data, status: RegistrationStatus.PENDING, submittedAt: new Date().toISOString() });
    Database.save(db);
    await DataService.syncToCloud();
  },
  getPendingRegistrations: async () => Database.get().registrations.filter((r: any) => r.status === RegistrationStatus.PENDING),
  approveRegistration: async (studentId: string) => {
    const db = Database.get();
    const idx = db.registrations.findIndex((r: any) => r.studentId === studentId);
    if (idx > -1) {
      db.registrations[idx].status = RegistrationStatus.APPROVED;
      db.registrations[idx].approvedAt = new Date().toISOString();
      Database.save(db);
      await DataService.syncToCloud();
    }
  },
  rejectRegistration: async (studentId: string) => {
    const db = Database.get();
    const idx = db.registrations.findIndex((r: any) => r.studentId === studentId);
    if (idx > -1) {
      db.registrations[idx].status = RegistrationStatus.REJECTED;
      Database.save(db);
      await DataService.syncToCloud();
    }
  },
  markAttendance: async (records: any[]) => {
    const db = Database.get();
    records.forEach(rec => {
      if (!db.attendance[rec.studentId]) db.attendance[rec.studentId] = {};
      const studentAtt = db.attendance[rec.studentId];
      if (!studentAtt[rec.subject]) studentAtt[rec.subject] = { present: 0, total: 0 };
      studentAtt[rec.subject].total += 1;
      if (rec.status === 'PRESENT' || rec.status === 'LATE') studentAtt[rec.subject].present += 1;
    });
    Database.save(db);
    await DataService.syncToCloud();
  },
  getAssignments: async () => Database.get().assignments,
  publishAssignment: async (assignment: any) => {
    const db = Database.get();
    db.assignments.push({ id: `asg_${Date.now()}`, ...assignment });
    Database.save(db);
    await DataService.syncToCloud();
  },
  getMaterials: async () => Database.get().materials,
  uploadMaterial: async (material: any) => {
    const db = Database.get();
    db.materials.push({ id: `mat_${Date.now()}`, ...material, date: new Date().toISOString().split('T')[0] });
    Database.save(db);
    await DataService.syncToCloud();
  },
  submitBacklogRegistration: async (data: any) => {
    const db = Database.get();
    if (!db.backlogRegistrations) db.backlogRegistrations = [];
    db.backlogRegistrations = db.backlogRegistrations.filter((r: any) => r.studentId !== data.studentId);
    db.backlogRegistrations.push({ ...data, status: 'PENDING', submittedAt: new Date().toISOString() });
    Database.save(db);
    await DataService.syncToCloud();
  },
  getBacklogRegistration: async (studentId: string) => {
    const db = Database.get();
    return (db.backlogRegistrations || []).find((r: any) => r.studentId === studentId) || null;
  },

  // FIXED: Trigger Cloud Sync automatically for asset updates
  updateSystemAsset: async (key: string, value: any) => {
    const dbData = Database.get();
    dbData.assets[key] = value;
    Database.save(dbData);
    
    // Immediate Cloud Persistence for branding
    if (FIREBASE_READY) {
       await DataService.syncToCloud();
    }
  },

  // Legacy local-only method
  updateSystemAssetLocally: (key: string, value: any) => {
    const db = Database.get();
    db.assets[key] = value;
    Database.save(db);
  },
};
