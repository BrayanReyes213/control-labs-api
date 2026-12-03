"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncidentController = void 0;
const container_1 = require("../container");
const domain_error_1 = require("../errors/domain.error");
class IncidentController {
    static createIncident = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new domain_error_1.DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
            }
            const incident = await container_1.incidentService.createIncident(req.body, req.user.id);
            res.status(201).json({ success: true, data: incident });
        }
        catch (error) {
            next(error);
        }
    };
    static getIncidents = async (req, res, next) => {
        try {
            const filters = {
                estado: req.query.estado,
                prioridad: req.query.prioridad,
                equipmentId: req.query.equipmentId
            };
            const incidents = await container_1.incidentService.getIncidents(filters);
            res.status(200).json({ success: true, data: incidents });
        }
        catch (error) {
            next(error);
        }
    };
    static getIncidentById = async (req, res, next) => {
        try {
            const incident = await container_1.incidentService.getIncidentDetail(req.params.id);
            res.status(200).json({ success: true, data: incident });
        }
        catch (error) {
            next(error);
        }
    };
    static updateIncidentStatus = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new domain_error_1.DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
            }
            const incident = await container_1.incidentService.changeStatus(req.params.id, req.body, req.user.id);
            res.status(200).json({ success: true, data: incident });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.IncidentController = IncidentController;
