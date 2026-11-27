"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaEquipmentRepository = void 0;
const client_1 = require("@prisma/client");
const domain_error_1 = require("../errors/domain.error");
const toEquipmentType = (value) => {
    if (value === 'COMPUTADOR' ||
        value === 'MOUSE' ||
        value === 'TECLADO' ||
        value === 'CARGADOR' ||
        value === 'TELEVISOR' ||
        value === 'CONTROL_TV') {
        return value;
    }
    throw new Error(`Tipo de equipo no reconocido en la base de datos: ${value}`);
};
const toEquipmentStatus = (value) => {
    if (value === 'OPERATIVO' ||
        value === 'MANTENIMIENTO' ||
        value === 'FUERA_DE_SERVICIO') {
        return value;
    }
    throw new Error(`Estado de equipo no reconocido en la base de datos: ${value}`);
};
const isKnownError = (error, code) => error instanceof client_1.Prisma.PrismaClientKnownRequestError && error.code === code;
class PrismaEquipmentRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input) {
        try {
            const equipment = await this.database.equipment.create({
                data: {
                    placaSena: input.placaSena,
                    codigoActivo: input.codigoActivo,
                    tipo: input.tipo,
                    roomId: input.roomId,
                    estado: input.estado ?? 'OPERATIVO'
                }
            });
            return this.toDomain(equipment);
        }
        catch (error) {
            if (isKnownError(error, 'P2002')) {
                throw this.uniqueConflict(error, input.placaSena, input.codigoActivo);
            }
            if (isKnownError(error, 'P2003')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La sala indicada no existe.');
            }
            if (isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del equipo incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
        const equipment = await this.database.equipment.findMany({
            where: {
                roomId: filters.roomId,
                estado: filters.estado,
                tipo: filters.tipo,
                placaSena: filters.placaSena
                    ? { contains: filters.placaSena, mode: 'insensitive' }
                    : undefined,
                codigoActivo: filters.codigoActivo
                    ? { contains: filters.codigoActivo, mode: 'insensitive' }
                    : undefined
            },
            orderBy: [{ placaSena: 'asc' }, { id: 'asc' }]
        });
        return equipment.map((item) => this.toDomain(item));
    }
    async findById(id) {
        const equipment = await this.database.equipment.findUnique({ where: { id } });
        return equipment ? this.toDomain(equipment) : null;
    }
    async findByPlacaSena(placaSena) {
        const equipment = await this.database.equipment.findFirst({
            where: {
                placaSena: { equals: placaSena, mode: 'insensitive' }
            }
        });
        return equipment ? this.toDomain(equipment) : null;
    }
    async findByCodigoActivo(codigoActivo) {
        const equipment = await this.database.equipment.findFirst({
            where: {
                codigoActivo: { equals: codigoActivo, mode: 'insensitive' }
            }
        });
        return equipment ? this.toDomain(equipment) : null;
    }
    async update(id, changes) {
        try {
            const equipment = await this.database.equipment.update({
                where: { id },
                data: {
                    placaSena: changes.placaSena,
                    codigoActivo: changes.codigoActivo,
                    tipo: changes.tipo
                }
            });
            return this.toDomain(equipment);
        }
        catch (error) {
            if (isKnownError(error, 'P2025')) {
                return null;
            }
            if (isKnownError(error, 'P2002')) {
                throw this.uniqueConflict(error, changes.placaSena, changes.codigoActivo);
            }
            if (isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del equipo incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async updateStatus(id, estado) {
        try {
            const equipment = await this.database.equipment.update({
                where: { id },
                data: { estado }
            });
            return this.toDomain(equipment);
        }
        catch (error) {
            if (isKnownError(error, 'P2025')) {
                return null;
            }
            if (isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del equipo incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async move(id, roomId) {
        try {
            const equipment = await this.database.equipment.update({
                where: { id },
                data: { roomId }
            });
            return this.toDomain(equipment);
        }
        catch (error) {
            if (isKnownError(error, 'P2025')) {
                return null;
            }
            if (isKnownError(error, 'P2003')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La sala indicada no existe.');
            }
            if (isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del equipo incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async countByRoomAndType(roomId, tipo) {
        return this.database.equipment.count({
            where: { roomId, tipo }
        });
    }
    uniqueConflict(error, placaSena, codigoActivo) {
        const rawTarget = error.meta?.target;
        const target = Array.isArray(rawTarget)
            ? rawTarget.join(',')
            : typeof rawTarget === 'string'
                ? rawTarget
                : '';
        if (target.includes('codigo') && !target.includes('placa')) {
            return new domain_error_1.DomainError('CONFLICT', `Ya existe un equipo con el código de activo ${codigoActivo ?? ''}.`);
        }
        if (!target &&
            placaSena === undefined &&
            codigoActivo !== undefined) {
            return new domain_error_1.DomainError('CONFLICT', `Ya existe un equipo con el código de activo ${codigoActivo}.`);
        }
        return new domain_error_1.DomainError('CONFLICT', `Ya existe un equipo con la placa SENA ${placaSena ?? ''}.`);
    }
    toDomain(equipment) {
        return {
            id: equipment.id,
            placaSena: equipment.placaSena,
            codigoActivo: equipment.codigoActivo,
            tipo: toEquipmentType(equipment.tipo),
            roomId: equipment.roomId,
            estado: toEquipmentStatus(equipment.estado)
        };
    }
}
exports.PrismaEquipmentRepository = PrismaEquipmentRepository;
