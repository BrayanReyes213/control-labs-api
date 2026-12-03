"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUserRolePayload = exports.validateUserActivePayload = exports.validateUserUpdatePayload = exports.validateUserPayload = void 0;
const roles_1 = require("../auth/roles");
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CREATE_FIELDS = new Set(['nombre', 'email', 'rol', 'password']);
const UPDATE_FIELDS = new Set(['nombre', 'email']);
const MAX_NAME_LENGTH = 150;
const MAX_EMAIL_LENGTH = 255;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72;
const isName = (value) => typeof value === 'string' &&
    value.trim() !== '' &&
    value.trim().length <= MAX_NAME_LENGTH;
const isEmail = (value) => typeof value === 'string' &&
    value.trim().length <= MAX_EMAIL_LENGTH &&
    EMAIL_PATTERN.test(value.trim());
const isPassword = (value) => typeof value === 'string' &&
    value.length >= MIN_PASSWORD_LENGTH &&
    value.length <= MAX_PASSWORD_LENGTH;
const isCreateUserDTO = (value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    const user = value;
    return (Object.keys(user).every((key) => CREATE_FIELDS.has(key)) &&
        isName(user.nombre) &&
        isEmail(user.email) &&
        (0, roles_1.isUserRole)(user.rol) &&
        isPassword(user.password));
};
const isUpdateUserDTO = (value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    const user = value;
    const keys = Object.keys(user);
    return (keys.length > 0 &&
        keys.every((key) => UPDATE_FIELDS.has(key)) &&
        (user.nombre === undefined || isName(user.nombre)) &&
        (user.email === undefined || isEmail(user.email)));
};
const isChangeUserRoleDTO = (value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    const body = value;
    const keys = Object.keys(body);
    return keys.length === 1 && keys[0] === 'rol' && (0, roles_1.isUserRole)(body.rol);
};
const isUpdateUserActiveDTO = (value) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    const body = value;
    const keys = Object.keys(body);
    return (keys.length === 1 &&
        keys[0] === 'activo' &&
        typeof body.activo === 'boolean');
};
const validateUserPayload = (req, res, next) => {
    const body = req.body;
    if (!isCreateUserDTO(body)) {
        res.status(400).json({
            success: false,
            error: 'Datos del usuario inválidos.'
        });
        return;
    }
    next();
};
exports.validateUserPayload = validateUserPayload;
const validateUserUpdatePayload = (req, res, next) => {
    const body = req.body;
    if (!isUpdateUserDTO(body)) {
        res.status(400).json({
            success: false,
            error: 'Datos de actualización del usuario inválidos.'
        });
        return;
    }
    next();
};
exports.validateUserUpdatePayload = validateUserUpdatePayload;
const validateUserActivePayload = (req, res, next) => {
    const body = req.body;
    if (!isUpdateUserActiveDTO(body)) {
        res.status(400).json({
            success: false,
            error: 'El campo activo debe ser un booleano.'
        });
        return;
    }
    next();
};
exports.validateUserActivePayload = validateUserActivePayload;
const validateUserRolePayload = (req, res, next) => {
    const body = req.body;
    if (!isChangeUserRoleDTO(body)) {
        res.status(400).json({
            success: false,
            error: 'El rol debe ser ADMIN, GUARDA o INSTRUCTOR.'
        });
        return;
    }
    next();
};
exports.validateUserRolePayload = validateUserRolePayload;
