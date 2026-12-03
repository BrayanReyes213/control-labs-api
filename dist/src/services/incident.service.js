"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncidentService = void 0;
const incident_dto_1 = require("../dtos/incident.dto");
const domain_error_1 = require("../errors/domain.error");
const MAX_DESCRIPTION_LENGTH = 2000;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INCIDENT_ID_PATTERN = /^[1-9]\d*$/;
class IncidentService {
    incidentRepository;
    equipmentRepository;
    userRepository;
    constructor(incidentRepository, equipmentRepository, userRepository) {
        this.incidentRepository = incidentRepository;
        this.equipmentRepository = equipmentRepository;
        this.userRepository = userRepository;
    }
    async createIncident(input, reporterId) {
        const reporter = await this.ensureActiveUser(reporterId, 'registrar incidentes');
        this.validateId(input.equipmentId, 'El identificador del equipo');
        this.validatePriority(input.prioridad);
        const descripcion = input.descripcion.trim();
        if (descripcion === '') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La descripción del incidente es obligatoria.');
        }
        if (descripcion.length > MAX_DESCRIPTION_LENGTH) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `La descripción del incidente no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres.`);
        }
        const equipment = await this.equipmentRepository.findById(input.equipmentId);
        if (!equipment) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un equipo con identificador ${input.equipmentId}.`);
        }
        const incident = await this.incidentRepository.create({
            equipmentId: equipment.id,
            descripcion,
            prioridad: input.prioridad
        }, reporter.id);
        if (input.prioridad === 'CRITICA') {
            const updatedEquipment = await this.equipmentRepository.updateStatus(equipment.id, 'FUERA_DE_SERVICIO');
            if (!updatedEquipment) {
                throw new domain_error_1.DomainError('NOT_FOUND', `No existe un equipo con identificador ${equipment.id}.`);
            }
        }
        return incident;
    }
    async getIncidents(filters = {}) {
        if (filters.estado !== undefined) {
            this.validateStatus(filters.estado);
        }
        if (filters.prioridad !== undefined) {
            this.validatePriority(filters.prioridad);
        }
        if (filters.equipmentId !== undefined) {
            this.validateId(filters.equipmentId, 'El identificador del equipo');
        }
        return this.incidentRepository.findAll({
            estado: filters.estado,
            prioridad: filters.prioridad,
            equipmentId: filters.equipmentId?.toLowerCase()
        });
    }
    async getIncidentDetail(id) {
        this.validateIncidentId(id);
        const incident = await this.incidentRepository.findById(id);
        if (!incident) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un incidente con identificador ${id}.`);
        }
        return incident;
    }
    async changeStatus(id, input, actorId) {
        this.validateIncidentId(id);
        const actor = await this.ensureActiveUser(actorId, 'cambiar el estado de incidentes');
        const incident = await this.incidentRepository.findById(id);
        if (!incident) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un incidente con identificador ${id}.`);
        }
        const changes = this.resolveTransition(incident, input, actor.id);
        const updatedIncident = await this.incidentRepository.updateStatus(id, incident.estado, changes);
        if (updatedIncident) {
            return updatedIncident;
        }
        const currentIncident = await this.incidentRepository.findById(id);
        if (!currentIncident) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un incidente con identificador ${id}.`);
        }
        throw new domain_error_1.DomainError('CONFLICT', 'El incidente cambió de estado mientras se procesaba la solicitud.');
    }
    resolveTransition(incident, input, actorId) {
        const current = incident.estado;
        const target = input.estado;
        if (current === 'PENDIENTE' && target === 'EN_PROCESO') {
            return { estado: 'EN_PROCESO' };
        }
        if (current === 'EN_PROCESO' && target === 'RESUELTA') {
            const solucion = input.solucion?.trim();
            if (!solucion) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La solución es obligatoria para resolver el incidente.');
            }
            return {
                estado: 'RESUELTA',
                solucion,
                resolvedAt: new Date(),
                resolvedBy: actorId
            };
        }
        if (current === 'RESUELTA' && target === 'EN_PROCESO') {
            if (input.reabrir !== true) {
                throw new domain_error_1.DomainError('CONFLICT', 'Para reabrir un incidente resuelto debe enviar reabrir: true.');
            }
            return {
                estado: 'EN_PROCESO',
                solucion: null,
                resolvedAt: null,
                resolvedBy: null
            };
        }
        throw new domain_error_1.DomainError('CONFLICT', `No se puede cambiar un incidente de ${current} a ${target}.`);
    }
    async ensureActiveUser(userId, action) {
        if (!userId || !UUID_PATTERN.test(userId)) {
            throw new domain_error_1.DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
        }
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new domain_error_1.DomainError('UNAUTHORIZED', 'El usuario autenticado no existe.');
        }
        if (!user.activo) {
            throw new domain_error_1.DomainError('FORBIDDEN', `El usuario no está autorizado para ${action}.`);
        }
        return { id: user.id };
    }
    validatePriority(prioridad) {
        if (!incident_dto_1.INCIDENT_PRIORITIES.includes(prioridad)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La prioridad debe ser BAJA, MEDIA, ALTA o CRITICA.');
        }
    }
    validateStatus(estado) {
        if (!incident_dto_1.INCIDENT_STATUSES.includes(estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado debe ser PENDIENTE, EN_PROCESO o RESUELTA.');
        }
    }
    validateIncidentId(id) {
        if (!INCIDENT_ID_PATTERN.test(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del incidente debe ser un entero positivo.');
        }
    }
    validateId(id, label) {
        if (typeof id !== 'string' || !UUID_PATTERN.test(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `${label} debe ser un UUID válido.`);
        }
    }
}
exports.IncidentService = IncidentService;
