"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = require("jsonwebtoken");
const jwt_1 = require("../auth/jwt");
const authenticate = (req, res, next) => {
    const authorization = req.header('authorization');
    const bearerToken = /^Bearer\s+([^\s]+)$/i.exec(authorization ?? '');
    if (!bearerToken) {
        res.status(401).json({ success: false, error: 'Se requiere un token Bearer válido.' });
        return;
    }
    try {
        const user = (0, jwt_1.verifyAccessToken)(bearerToken[1]);
        if (!user) {
            res.status(401).json({ success: false, error: 'El token no es válido.' });
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.JsonWebTokenError ||
            error instanceof jsonwebtoken_1.TokenExpiredError ||
            error instanceof jsonwebtoken_1.NotBeforeError) {
            res.status(401).json({ success: false, error: 'El token no es válido o ha expirado.' });
            return;
        }
        next(error);
    }
};
exports.authenticate = authenticate;
const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        res.status(401).json({ success: false, error: 'Debes iniciar sesión para continuar.' });
        return;
    }
    if (!allowedRoles.includes(req.user.rol)) {
        res.status(403).json({ success: false, error: 'No tienes permiso para realizar esta acción.' });
        return;
    }
    next();
};
exports.authorize = authorize;
