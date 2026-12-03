"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaIncidentRepository = void 0;
const client_1 = require("@prisma/client");
const domain_error_1 = require("../errors/domain.error");
const toIncidentPriority = (value) => {
    if (value === 'BAJA' ||
        value === 'MEDIA' ||
        value === 'ALTA' ||
        value === 'CRITICA') {
        return value;
    }
    throw new Error(`Prioridad de incidente no reconocida en la base de datos: ${value}`);
};
const toIncidentStatus = (value) => {
    if (value === 'PENDIENTE' || value === 'EN_PROCESO' || value === 'RESUELTA') {
        return value;
    }
    throw new Error(`Estado de incidente no reconocido en la base de datos: ${value}`);
};
const isKnownError = (error, code) => error instanceof client_1.Prisma.PrismaClientKnownRequestError && error.code === code;
class PrismaIncidentRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input, reportedBy) {
        try {
            const incident = await this.database.incident.create({
                data: {
                    equipmentId: input.equipmentId,
                    reportedBy,
                    descripcion: input.descripcion,
                    prioridad: input.prioridad
                }
            });
            return this.toDomain(incident);
        }
        catch (error) {
            if (isKnownError(error, 'P2003')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El equipo o el reportante indicados no existen.');
            }
            if (isKnownError(error, 'P2004')) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Los datos del incidente incumplen una restricción de la base de datos.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
        const incidents = await this.database.incident.findMany({
            where: {
                estado: filters.estado,
                prioridad: filters.prioridad,
                equipmentId: filters.equipmentId
            },
            orderBy: { createdAt: 'desc' }
        });
        return incidents.map((incident) => this.toDomain(incident));
    }
    async findById(id) {
        const incident = await this.database.incident.findUnique({
            where: { id: BigInt(id) }
        });
        return incident ? this.toDomain(incident) : null;
    }
    async updateStatus(id, expectedStatus, changes) {
        const result = await this.database.incident.updateMany({
            where: {
                id: BigInt(id),
                estado: expectedStatus
            },
            data: {
                estado: changes.estado,
                solucion: changes.solucion,
                resolvedAt: changes.resolvedAt,
                resolvedBy: changes.resolvedBy
            }
        });
        return result.count === 0 ? null : this.findById(id);
    }
    toDomain(incident) {
        return {
            id: incident.id.toString(),
            equipmentId: incident.equipmentId,
            reportedBy: incident.reportedBy,
            descripcion: incident.descripcion,
            prioridad: toIncidentPriority(incident.prioridad),
            estado: toIncidentStatus(incident.estado),
            createdAt: incident.createdAt.toISOString(),
            resolvedAt: incident.resolvedAt?.toISOString() ?? null,
            resolvedBy: incident.resolvedBy,
            solucion: incident.solucion
        };
    }
}
exports.PrismaIncidentRepository = PrismaIncidentRepository;
