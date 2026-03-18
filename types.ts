
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  FACULTY = 'FACULTY',
  STUDENT = 'STUDENT'
}

export enum RegistrationStatus {
  NOT_STARTED = 'NOT_STARTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  tempPassword?: string;
  status?: 'PROVISIONAL' | 'ACTIVE' | 'INACTIVE' | 'GRADUATED';
}

export interface Student extends User {
  studentId: string;
  enrollmentNo: string;
  program: string;
  semester: number;
  batch: string;
  cgpa: number;
  attendance: number;
  feesDue: number;
  admissionData?: any;
}

export interface Faculty extends User {
  department: string;
  designation: string;
  subjects: string[];
  employeeId?: string;
}

export interface SemesterRegistration {
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  semester: number;
  selectedSubjects: string[];
  status: RegistrationStatus;
  submittedAt: string;
  approvedAt?: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  targetRoles: UserRole[];
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  department: string;
  type?: string;
}

export interface FeeTransaction {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  type: 'TUITION' | 'HOSTEL' | 'TRANSPORT' | 'EXAM';
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
}

export interface AuthState {
  user: User | Student | Faculty | null;
  isAuthenticated: boolean;
  token: string | null;
}
