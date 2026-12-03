"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateIncidentStatusPayload = exports.validateIncidentFilters = exports.validateIncidentIdParam = exports.validateIncidentPayload = void 0;
const incident_dto_1 = require("../dtos/incident.dto");
const CREATE_FIELDS = new Set(['equipmentId', 'descripcion', 'prioridad']);
const STATUS_FIELDS = new Set(['estado', 'solucion', 'reabrir']);
const FILTER_FIELDS = new Set(['estado', 'prioridad', 'equipmentId']);
const MAX_DESCRIPTION_LENGTH = 2000;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INCIDENT_ID_PATTERN = /^[1-9]\d*$/;
const isUuid = (value) => typeof value === 'string' && UUID_PATTERN.test(value);
const isDescription = (value) => typeof value === 'string' &&
    value.trim() !== '' &&
    value.trim().length <= MAX_DESCRIPTION_LENGTH;
const isSolution = (value) => typeof value === 'string' && value.trim() !== '';
const isPriority = (value) => typeof value === 'string' &&
    incident_dto_1.INCIDENT_PRIORITIES.includes(value);
const isStatus = (value) => typeof value === 'string' &&
    incident_dto_1.INCIDENT_STATUSES.includes(value);
const isCreateIncidentDTO = (value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    const incident = value;
    return (Object.keys(incident).every((key) => CREATE_FIELDS.has(key)) &&
        isUuid(incident.equipmentId) &&
        isDescription(incident.descripcion) &&
        isPriority(incident.prioridad));
};
const isUpdateIncidentStatusDTO = (value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    const body = value;
    if (!Object.keys(body).every((key) => STATUS_FIELDS.has(key))) {
        return false;
    }
    if (!isStatus(body.estado)) {
        return false;
    }
    if (body.solucion !== undefined && !isSolution(body.solucion)) {
        return false;
    }
    if (body.reabrir !== undefined && typeof body.reabrir !== 'boolean') {
        return false;
    }
    if (body.estado === 'RESUELTA' && !isSolution(body.solucion)) {
        return false;
    }
    return true;
};
const reject = (res, error) => {
    res.status(400).json({
        success: false,
        error
    });
};
const validateIncidentPayload = (req, res, next) => {
    const body = req.body;
    if (!isCreateIncidentDTO(body)) {
        reject(res, 'Datos del incidente inválidos.');
        return;
    }
    next();
};
exports.validateIncidentPayload = validateIncidentPayload;
const validateIncidentIdParam = (req, res, next) => {
    const { id } = req.params;
    if (typeof id !== 'string' || !INCIDENT_ID_PATTERN.test(id)) {
        reject(res, 'El identificador del incidente debe ser un entero positivo.');
        return;
    }
    next();
};
exports.validateIncidentIdParam = validateIncidentIdParam;
const validateIncidentFilters = (req, res, next) => {
    const { estado, prioridad, equipmentId } = req.query;
    if (!Object.keys(req.query).every((key) => FILTER_FIELDS.has(key)) ||
        (estado !== undefined && !isStatus(estado)) ||
        (prioridad !== undefined && !isPriority(prioridad)) ||
        (equipmentId !== undefined && !isUuid(equipmentId))) {
        reject(res, 'Filtros del incidente inválidos.');
        return;
    }
    next();
};
exports.validateIncidentFilters = validateIncidentFilters;
const validateIncidentStatusPayload = (req, res, next) => {
    const body = req.body;
    if (!isUpdateIncidentStatusDTO(body)) {
        reject(res, 'El estado del incidente no es válido.');
        return;
    }
    next();
};
exports.validateIncidentStatusPayload = validateIncidentStatusPayload;
