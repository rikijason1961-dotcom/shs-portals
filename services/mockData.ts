
import { UserRole, User, Student, Faculty, Notice, Course, FeeTransaction } from '../types';

export const MOCK_USERS: (User | Student | Faculty)[] = [
  {
    id: 'u1',
    name: 'Riki Jason',
    email: 'riki.jason1961@gmail.com',
    role: UserRole.SUPER_ADMIN,
    avatar: 'https://ui-avatars.com/api/?name=Riki+Jason&background=0D8ABC&color=fff',
    // Set the initial password here so it persists in the database object
    tempPassword: 'Riki@7677903296'
  }
];

export const MOCK_NOTICES: Notice[] = [];

export const MOCK_COURSES: Course[] = [];

export const MOCK_TRANSACTIONS: FeeTransaction[] = [];
