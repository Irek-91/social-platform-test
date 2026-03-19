import type { UserRole } from './user-role';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}
