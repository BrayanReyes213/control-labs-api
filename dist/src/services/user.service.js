"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const roles_1 = require("../auth/roles");
const domain_error_1 = require("../errors/domain.error");
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_NAME_LENGTH = 150;
const MAX_EMAIL_LENGTH = 255;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72;
const PASSWORD_SALT_ROUNDS = 10;
class UserService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async createUser(input, requesterId, requesterRole) {
        await this.ensureAdminRequester(requesterId, requesterRole, 'crear usuarios');
        this.validateName(input.nombre);
        const email = this.normalizeEmail(input.email);
        this.validateEmail(email);
        this.validateRole(input.rol);
        this.validatePassword(input.password);
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            throw new domain_error_1.DomainError('CONFLICT', `Ya existe un usuario con el email ${email}.`);
        }
        const passwordHash = await bcryptjs_1.default.hash(input.password, PASSWORD_SALT_ROUNDS);
        return this.userRepository.create({
            nombre: input.nombre.trim(),
            email,
            rol: input.rol,
            passwordHash
        });
    }
    async getUsers(filters = {}) {
        if (filters.rol !== undefined) {
            this.validateRole(filters.rol);
        }
        const nombre = filters.nombre !== undefined ? filters.nombre.trim().toLowerCase() : '';
        return this.userRepository.findAll({
            rol: filters.rol,
            activo: filters.activo,
            nombre: nombre === '' ? undefined : nombre,
            email: filters.email !== undefined
                ? this.normalizeEmail(filters.email)
                : undefined
        });
    }
    async getUserDetail(id) {
        this.validateId(id);
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
        }
        return user;
    }
    async updateUser(id, input, requesterId, requesterRole) {
        this.validateId(id);
        if (!requesterId || !UUID_PATTERN.test(requesterId)) {
            throw new domain_error_1.DomainError('FORBIDDEN', 'Se requiere una identidad autenticada.');
        }
        if (requesterId.toLowerCase() !== id.toLowerCase()) {
            await this.ensureAdminRequester(requesterId, requesterRole, 'editar otros usuarios');
        }
        const currentUser = await this.userRepository.findById(id);
        if (!currentUser) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
        }
        const changes = {};
        if (input.nombre !== undefined) {
            this.validateName(input.nombre);
            changes.nombre = input.nombre.trim();
        }
        if (input.email !== undefined) {
            const email = this.normalizeEmail(input.email);
            this.validateEmail(email);
            const existingUser = await this.userRepository.findByEmail(email);
            if (existingUser && existingUser.id !== id) {
                throw new domain_error_1.DomainError('CONFLICT', `Ya existe un usuario con el email ${email}.`);
            }
            changes.email = email;
        }
        if (Object.keys(changes).length === 0) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'Debe enviar al menos un campo para actualizar.');
        }
        const updatedUser = await this.userRepository.update(id, changes);
        if (!updatedUser) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
        }
        return updatedUser;
    }
    async changeUserRole(requesterId, requesterRole, targetId, rol) {
        await this.ensureAdminRequester(requesterId, requesterRole, 'cambiar roles');
        this.validateId(targetId);
        this.validateRole(rol);
        const target = await this.userRepository.findById(targetId);
        if (!target) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${targetId}.`);
        }
        const updatedUser = await this.userRepository.update(targetId, { rol });
        if (!updatedUser) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${targetId}.`);
        }
        return updatedUser;
    }
    async setUserActive(id, activo, requesterId, requesterRole) {
        await this.ensureAdminRequester(requesterId, requesterRole, 'cambiar el estado de usuarios');
        this.validateId(id);
        const updatedUser = await this.userRepository.setActive(id, activo);
        if (!updatedUser) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
        }
        return updatedUser;
    }
    async ensureAdminRequester(requesterId, requesterRole, action) {
        if (!requesterId ||
            !UUID_PATTERN.test(requesterId) ||
            requesterRole !== 'ADMIN') {
            throw new domain_error_1.DomainError('FORBIDDEN', 'Se requiere una identidad autenticada con rol ADMIN.');
        }
        const requester = await this.userRepository.findById(requesterId);
        if (!requester || !requester.activo || requester.rol !== 'ADMIN') {
            throw new domain_error_1.DomainError('FORBIDDEN', `El solicitante no está autorizado para ${action}.`);
        }
        return requester;
    }
    validateName(nombre) {
        if (typeof nombre !== 'string' || nombre.trim() === '') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El nombre del usuario es obligatorio.');
        }
        if (nombre.trim().length > MAX_NAME_LENGTH) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `El nombre del usuario no puede superar los ${MAX_NAME_LENGTH} caracteres.`);
        }
    }
    validateEmail(email) {
        if (!EMAIL_PATTERN.test(email)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El email del usuario no es válido.');
        }
        if (email.length > MAX_EMAIL_LENGTH) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `El email del usuario no puede superar los ${MAX_EMAIL_LENGTH} caracteres.`);
        }
    }
    validatePassword(password) {
        if (typeof password !== 'string' ||
            password.length < MIN_PASSWORD_LENGTH ||
            password.length > MAX_PASSWORD_LENGTH) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `La contraseña debe tener entre ${MIN_PASSWORD_LENGTH} y ${MAX_PASSWORD_LENGTH} caracteres.`);
        }
    }
    validateRole(rol) {
        if (!(0, roles_1.isUserRole)(rol)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El rol debe ser ADMIN, GUARDA o INSTRUCTOR.');
        }
    }
    validateId(id) {
        if (!UUID_PATTERN.test(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del usuario debe ser un UUID válido.');
        }
    }
    normalizeEmail(email) {
        return email.trim().toLowerCase();
    }
}
exports.UserService = UserService;
