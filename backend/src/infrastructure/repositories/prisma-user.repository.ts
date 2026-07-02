import { Role } from '../../domain/users/role';
import { User } from '../../domain/users/user.entity';
import { CreateUserData, UserRepository } from '../../application/ports/user-repository';
import { PrismaModelClient } from '../prisma/prisma.service';
import { toUser } from './mappers';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaModelClient) {}

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? toUser(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? toUser(row) : null;
  }

  async findAll(): Promise<User[]> {
    const rows = await this.prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
    return rows.map(toUser);
  }

  async create(data: CreateUserData): Promise<User> {
    const row = await this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      },
    });
    return toUser(row);
  }

  async updateRole(id: string, role: Role): Promise<User> {
    const row = await this.prisma.user.update({ where: { id }, data: { role } });
    return toUser(row);
  }
}
