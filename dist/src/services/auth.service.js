"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jwt_1 = require("../auth/jwt");
const domain_error_1 = require("../errors/domain.error");
class AuthService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async login(input) {
        const email = input.email.trim().toLowerCase();
        const user = await this.userRepository.findByEmail(email);
        let passwordMatches = false;
        if (user?.passwordHash) {
            passwordMatches = await bcryptjs_1.default.compare(input.password, user.passwordHash);
        }
        if (!user || !user.activo || !passwordMatches) {
            throw new domain_error_1.DomainError('UNAUTHORIZED', 'Correo o contraseña incorrectos.');
        }
        const authenticatedUser = {
            id: user.id,
            email: user.email,
            rol: user.rol
        };
        return {
            accessToken: (0, jwt_1.createAccessToken)(authenticatedUser),
            expiresIn: jwt_1.TOKEN_LIFETIME_SECONDS,
            user: authenticatedUser
        };
    }
}
exports.AuthService = AuthService;
