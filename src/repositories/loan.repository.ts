import { ICreateLoanRequestDTO } from '../dtos/loan.dto';

export type LoanStatus = 'PENDIENTE_APROBACION' | 'APROBADO_Y_FIRMADO';

export interface Loan extends ICreateLoanRequestDTO {
  id: string;
  estado: LoanStatus;
  createdAt: string;
  acceptedAt: string | null;
}

export interface LoanFilters {
  roomId?: string;
  instructorId?: string;
  guardaId?: string;
 estados?: LoanStatus[];
}

export interface LoanRepository {
  isActiveInstructor(id: string): Promise<boolean>;
  create(input: ICreateLoanRequestDTO): Promise<Loan>;
  findAll(filters?: LoanFilters): Promise<Loan[]>;
  findById(id: string): Promise<Loan | null>;
  updateStatus(
    id: string,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null>;
}