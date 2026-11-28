"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaRoomRepository = void 0;
const client_1 = require("@prisma/client");
const domain_error_1 = require("../errors/domain.error");
const toRoomStatus = (value) => {
    if (value === 'OPERATIVO' ||
        value === 'MANTENIMIENTO' ||
        value === 'INACTIVO') {
        return value;
    }
    throw new Error(`Estado de ambiente no reconocido en la base de datos: ${value}`);
};
const isKnownError = (error, code) => error instanceof client_1.Prisma.PrismaClientKnownRequestError && error.code === code;
class PrismaRoomRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input) {
        try {
            const room = await this.database.room.create({
                data: {
                    nombre: input.nombre,
                    bloque: input.bloque,
                    capacidadPcs: input.capacidadPcs,
                    estado: 'OPERATIVO'
                }
            });
            return this.toDomain(room);
        }
        catch (error) {
            if (isKnownError(error, 'P2002')) {
                throw new domain_error_1.DomainError('CONFLICT', `Ya existe un ambiente con el nombre ${input.nombre}.`);
            }
            if (isKnownError(error, 'P2003') ||
                isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del ambiente incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
        const rooms = await this.database.room.findMany({
            where: {
                nombre: filters.nombre
                    ? { contains: filters.nombre, mode: 'insensitive' }
                    : undefined,
                bloque: filters.bloque
                    ? { contains: filters.bloque, mode: 'insensitive' }
                    : undefined,
                estado: filters.estado
            },
            orderBy: [{ nombre: 'asc' }, { id: 'asc' }]
        });
        return rooms.map((room) => this.toDomain(room));
    }
    async findById(id) {
        const room = await this.database.room.findUnique({ where: { id } });
        return room ? this.toDomain(room) : null;
    }
    async findByName(nombre) {
        const room = await this.database.room.findFirst({
            where: {
                nombre: { equals: nombre, mode: 'insensitive' }
            }
        });
        return room ? this.toDomain(room) : null;
    }
    async update(id, changes) {
        try {
            const room = await this.database.room.update({
                where: { id },
                data: {
                    nombre: changes.nombre,
                    bloque: changes.bloque,
                    capacidadPcs: changes.capacidadPcs
                }
            });
            return this.toDomain(room);
        }
        catch (error) {
            if (isKnownError(error, 'P2025')) {
                return null;
            }
            if (isKnownError(error, 'P2002')) {
                throw new domain_error_1.DomainError('CONFLICT', `Ya existe un ambiente con el nombre ${changes.nombre ?? ''}.`);
            }
            if (isKnownError(error, 'P2003') ||
                isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del ambiente incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async updateStatus(id, estado) {
        try {
            const room = await this.database.room.update({
                where: { id },
                data: { estado }
            });
            return this.toDomain(room);
        }
        catch (error) {
            if (isKnownError(error, 'P2025')) {
                return null;
            }
            if (isKnownError(error, 'P2003') ||
                isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del ambiente incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    toDomain(room) {
        return {
            id: room.id,
            nombre: room.nombre,
            bloque: room.bloque,
            capacidadPcs: room.capacidadPcs,
            estado: toRoomStatus(room.estado)
        };
    }
}
exports.PrismaRoomRepository = PrismaRoomRepository;
