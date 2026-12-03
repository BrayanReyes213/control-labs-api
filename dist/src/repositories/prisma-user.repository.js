"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaUserRepository = void 0;
const client_1 = require("@prisma/client");
const roles_1 = require("../auth/roles");
const domain_error_1 = require("../errors/domain.error");
const toUserRole = (value) => {
    if ((0, roles_1.isUserRole)(value)) {
        return value;
    }
    throw new Error(`Rol de usuario no reconocido en la base de datos: ${value}`);
};
class PrismaUserRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input) {
        try {
            const user = await this.database.user.create({
                data: {
                    nombre: input.nombre,
                    email: input.email,
                    rol: input.rol,
                    passwordHash: input.passwordHash
                }
            });
            return this.toDomain(user);
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new domain_error_1.DomainError('CONFLICT', `Ya existe un usuario con el email ${input.email}.`);
            }
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                (error.code === 'P2003' || error.code === 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del usuario incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
        const users = await this.database.user.findMany({
            where: {
                rol: filters.rol,
                activo: filters.activo,
                nombre: filters.nombre
                    ? { contains: filters.nombre, mode: 'insensitive' }
                    : undefined,
                email: filters.email
                    ? { contains: filters.email, mode: 'insensitive' }
                    : undefined
            },
            orderBy: [{ createdAt: 'desc' }, { id: 'asc' }]
        });
        return users.map((user) => this.toDomain(user));
    }
    async findById(id) {
        const user = await this.database.user.findUnique({ where: { id } });
        return user ? this.toDomain(user) : null;
    }
    async findByEmail(email) {
        const user = await this.database.user.findUnique({ where: { email } });
        return user ? this.toAuthUser(user) : null;
    }
    async update(id, changes) {
        try {
            const user = await this.database.user.update({
                where: { id },
                data: {
                    nombre: changes.nombre,
                    email: changes.email,
                    rol: changes.rol
                }
            });
            return this.toDomain(user);
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025') {
                return null;
            }
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new domain_error_1.DomainError('CONFLICT', `Ya existe un usuario con el email ${changes.email ?? ''}.`);
            }
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                (error.code === 'P2003' || error.code === 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del usuario incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async setActive(id, activo) {
        try {
            const user = await this.database.user.update({
                where: { id },
                data: { activo }
            });
            return this.toDomain(user);
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025') {
                return null;
            }
            throw error;
        }
    }
    toDomain(user) {
        return {
            id: user.id,
            nombre: user.nombre,
            email: user.email,
            rol: toUserRole(user.rol),
            activo: user.activo,
            createdAt: user.createdAt.toISOString()
        };
    }
    toAuthUser(user) {
        return {
            ...this.toDomain(user),
            passwordHash: user.passwordHash
        };
    }
}
exports.PrismaUserRepository = PrismaUserRepository;
