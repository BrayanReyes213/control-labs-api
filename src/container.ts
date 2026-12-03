import { prisma } from './db/prisma';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaRoomRepository } from './repositories/prisma-room.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { EquipmentService } from './services/equipment.service';
import { LoanService } from './services/loan.service';
import { RoomService } from './services/room.service';
import { UserService } from './services/user.service';
import { AuthService } from './services/auth.service';

const loanRepository = new PrismaLoanRepository(prisma);
const userRepository = new PrismaUserRepository(prisma);
const roomRepository = new PrismaRoomRepository(prisma);
const equipmentRepository = new PrismaEquipmentRepository(prisma);

export const loanService = new LoanService(
  loanRepository,
  userRepository,
  roomRepository,
  equipmentRepository
);
export const userService = new UserService(userRepository);
export const roomService = new RoomService(
  roomRepository,
  equipmentRepository,
  userRepository,
  loanRepository
);
export const equipmentService = new EquipmentService(
  equipmentRepository,
  roomRepository,
  loanRepository,
  userRepository
);
export const authService = new AuthService(userRepository);