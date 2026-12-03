"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOKEN_LIFETIME_SECONDS = exports.verifyAccessToken = exports.createAccessToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const roles_1 = require("./roles");
const ISSUER = 'controllabs-api';
const AUDIENCE = 'controllabs-client';
const TOKEN_LIFETIME_SECONDS = 900;
exports.TOKEN_LIFETIME_SECONDS = TOKEN_LIFETIME_SECONDS;
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
        throw new Error('JWT_SECRET debe estar configurado con al menos 32 bytes.');
    }
    return secret;
};
const createAccessToken = (user) => jsonwebtoken_1.default.sign({ email: user.email, rol: user.rol }, getJwtSecret(), {
    algorithm: 'HS256',
    audience: AUDIENCE,
    expiresIn: TOKEN_LIFETIME_SECONDS,
    issuer: ISSUER,
    subject: user.id
});
exports.createAccessToken = createAccessToken;
const verifyAccessToken = (token) => {
    const payload = jsonwebtoken_1.default.verify(token, getJwtSecret(), {
        algorithms: ['HS256'],
        audience: AUDIENCE,
        issuer: ISSUER
    });
    if (typeof payload === 'string' ||
        typeof payload.sub !== 'string' ||
        typeof payload.email !== 'string' ||
        !(0, roles_1.isUserRole)(payload.rol)) {
        return null;
    }
    return { id: payload.sub, email: payload.email, rol: payload.rol };
};
exports.verifyAccessToken = verifyAccessToken;
