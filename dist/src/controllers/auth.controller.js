"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const domain_error_1 = require("../errors/domain.error");
const container_1 = require("../container");
class AuthController {
    static login = async (req, res, next) => {
        try {
            const result = await container_1.authService.login(req.body);
            res.status(200).json({ success: true, data: result });
        }
        catch (error) {
            next(error);
        }
    };
    static me = (req, res, next) => {
        if (!req.user) {
            next(new domain_error_1.DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.'));
            return;
        }
        res.status(200).json({ success: true, data: req.user });
    };
}
exports.AuthController = AuthController;
