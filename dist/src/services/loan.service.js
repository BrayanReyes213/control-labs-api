"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoanService = void 0;
const domain_error_1 = require("../errors/domain.error");
class LoanService {
    loanRepository;
    userRepository;
    roomRepository;
    equipmentRepository;
    constructor(loanRepository, userRepository, roomRepository, equipmentRepository) {
        this.loanRepository = loanRepository;
        this.userRepository = userRepository;
        this.roomRepository = roomRepository;
        this.equipmentRepository = equipmentRepository;
    }
    async createLoan(input) {
        if (!Number.isInteger(input.numeroPc) || input.numeroPc <= 0) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El número de PCs debe ser un entero positivo.');
        }
        const instructorId = input.instructorId.toLowerCase();
        const guardaId = input.guardaId.toLowerCase();
        const roomId = input.roomId.toLowerCase();
        const instructor = await this.userRepository.findById(instructorId);
        if (!instructor) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un instructor con identificador ${instructorId}.`);
        }
        if (!instructor.activo) {
            throw new domain_error_1.DomainError('CONFLICT', 'El instructor asignado no está activo.');
        }
        const guarda = await this.userRepository.findById(guardaId);
        if (!guarda) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un guarda con identificador ${guardaId}.`);
        }
        if (!guarda.activo) {
            throw new domain_error_1.DomainError('CONFLICT', 'El guarda asignado no está activo.');
        }
        const room = await this.roomRepository.findById(roomId);
        if (!room) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un ambiente con identificador ${roomId}.`);
        }
        if (room.estado !== 'OPERATIVO') {
            throw new domain_error_1.DomainError('CONFLICT', 'El ambiente asignado no está operativo.');
        }
        const availableComputers = await this.equipmentRepository.findAll({
            roomId,
            tipo: 'COMPUTADOR',
            estado: 'OPERATIVO'
        });
        if (availableComputers.length < input.numeroPc) {
            throw new domain_error_1.DomainError('CONFLICT', 'No hay suficientes computadores operativos en el ambiente.');
        }
        if (!(await this.loanRepository.isActiveInstructor(input.instructorId))) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El instructor seleccionado no existe o no está activo.');
        }
        return this.loanRepository.create({
            roomId,
            instructorId,
            guardaId,
            numeroPc: input.numeroPc
        });
    }
    async getLoans(filters = {}) {
        if (filters.roomId !== undefined && !this.isUuid(filters.roomId)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El filtro roomId debe ser un UUID válido.');
        }
        return this.loanRepository.findAll({
            roomId: filters.roomId?.toLowerCase()
        });
    }
    async getLoanDetail(id, ownership = {}) {
        this.validateId(id);
        const loan = await this.loanRepository.findById(id);
        if (!loan) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un préstamo con identificador ${id}.`);
        }
        if ((ownership.instructorId && loan.instructorId !== ownership.instructorId) ||
            (ownership.guardaId && loan.guardaId !== ownership.guardaId)) {
            throw new domain_error_1.DomainError('FORBIDDEN', 'No tienes permiso para consultar este préstamo.');
        }
        return loan;
    }
    async acceptLoan(id, instructorId) {
        this.validateId(id);
        const updatedLoan = await this.loanRepository.updateStatus(id, 'PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO');
        if (updatedLoan) {
            return updatedLoan;
        }
        const currentLoan = await this.loanRepository.findById(id);
        if (!currentLoan) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un préstamo con identificador ${id}.`);
        }
        if (currentLoan.instructorId !== instructorId) {
            throw new domain_error_1.DomainError('FORBIDDEN', 'No tienes permiso para aceptar este préstamo.');
        }
        throw new domain_error_1.DomainError('CONFLICT', 'El préstamo ya fue aceptado y no puede aceptarse nuevamente.');
    }
    validateId(id) {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del préstamo debe ser un UUID válido.');
        }
    }
    isUuid(value) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
    }
}
exports.LoanService = LoanService;
