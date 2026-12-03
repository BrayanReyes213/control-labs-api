"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoanController = void 0;
const container_1 = require("../container");
const domain_error_1 = require("../errors/domain.error");
class LoanController {
    static createLoan = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new domain_error_1.DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
            }
            const loan = await container_1.loanService.createLoan({
                ...req.body,
                guardaId: req.user.id
            });
            res.status(201).json({ success: true, data: loan });
        }
        catch (error) {
            next(error);
        }
    };
    static getLoansByFilter = async (req, res, next) => {
        try {
            const loans = await container_1.loanService.getLoans({
                roomId: req.query.roomId,
                ...(req.user?.rol === 'INSTRUCTOR' ? { instructorId: req.user.id } : {}),
                ...(req.user?.rol === 'GUARDA' ? { guardaId: req.user.id } : {})
            });
            res.status(200).json({ success: true, data: loans });
        }
        catch (error) {
            next(error);
        }
    };
    static getLoanById = async (req, res, next) => {
        try {
            const loan = await container_1.loanService.getLoanDetail(req.params.id, req.user?.rol === 'INSTRUCTOR' ? { instructorId: req.user.id }
                : req.user?.rol === 'GUARDA' ? { guardaId: req.user.id } : {});
            res.status(200).json({ success: true, data: loan });
        }
        catch (error) {
            next(error);
        }
    };
    static acceptLoanInventory = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new domain_error_1.DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
            }
            const loan = await container_1.loanService.acceptLoan(req.params.id, req.user.id);
            res.status(200).json({ success: true, data: loan });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.LoanController = LoanController;
