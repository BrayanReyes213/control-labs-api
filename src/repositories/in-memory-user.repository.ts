import { randomUUID } from 'crypto';
import {
  AuthUser,
  CreateUserRecord,
  UpdateUserRecord,
  User,
  UserFilters,
  UserRepository
} from './user.repository';

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, AuthUser>();

  public async create(input: CreateUserRecord): Promise<User> {
    const user: AuthUser = {
      ...input,
      email: input.email.toLowerCase(),
      id: randomUUID(),
      activo: true,
      createdAt: new Date().toISOString()
    };
    this.users.set(user.id, user);
    return this.toPublic(user);
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    const normalizedNombre = filters.nombre?.toLowerCase();
    const normalizedEmail = filters.email?.toLowerCase();
    return Array.from(this.users.values())
      .filter(
        (user) =>
          (filters.rol === undefined || user.rol === filters.rol) &&
          (filters.activo === undefined || user.activo === filters.activo) &&
          (!normalizedNombre ||
            user.nombre.toLowerCase().includes(normalizedNombre)) &&
          (!normalizedEmail || user.email.toLowerCase().includes(normalizedEmail))
      )
      .sort(
        (a, b) =>
          b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id)
      )
      .map((user) => this.toPublic(user));
  }

  public async findById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user ? this.toPublic(user) : null;
  }

  public async findByEmail(email: string): Promise<AuthUser | null> {
    const normalizedEmail = email.toLowerCase();
    const user = Array.from(this.users.values()).find(
      (candidate) => candidate.email.toLowerCase() === normalizedEmail
    );
    return user ? { ...user } : null;
  }

  public async update(
    id: string,
    changes: UpdateUserRecord
  ): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) {
      return null;
    }

    const updated: AuthUser = {
      ...user,
      ...changes,
      email: changes.email?.toLowerCase() ?? user.email
    };
    this.users.set(id, updated);
    return this.toPublic(updated);
  }

  public async setActive(id: string, activo: boolean): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) {
      return null;
    }

    const updated: AuthUser = {
      ...user,
      activo
    };
    this.users.set(id, updated);
    return this.toPublic(updated);
  }

  private toPublic(user: AuthUser): User {
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return publicUser;
  }
}
