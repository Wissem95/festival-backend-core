import { Role } from '../../domain/users/role';
import { User } from '../../domain/users/user.entity';

export interface CreateUserData {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  create(data: CreateUserData): Promise<User>;
  updateRole(id: string, role: Role): Promise<User>;
}

export const USER_REPOSITORY = Symbol('UserRepository');
