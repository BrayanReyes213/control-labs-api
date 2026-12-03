"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isUserRole = exports.USER_ROLES = void 0;
exports.USER_ROLES = ['ADMIN', 'GUARDA', 'INSTRUCTOR'];
const isUserRole = (value) => typeof value === 'string' && exports.USER_ROLES.some((role) => role === value);
exports.isUserRole = isUserRole;
