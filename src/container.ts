import { prisma } from './db/prisma';
import { InMemoryEquipmentRepository } from './repositories/in-memory-equipment.repository';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { InMemoryRoomRepository } from './repositories/in-memory-room.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { EquipmentService } from './services/equipment.service';
import { LoanService } from './services/loan.service';
import { RoomService } from './services/room.service';
import { UserService } from './services/user.service';

const loanRepository = new PrismaLoanRepository(prisma);
const userRepository = new PrismaUserRepository(prisma);
const roomRepository = new InMemoryRoomRepository();
const equipmentRepository = new InMemoryEquipmentRepository();

export const loanService = new LoanService(
  loanRepository,
  userRepository,
  roomRepository,
  equipmentRepository
);
export const userService = new UserService(userRepository);
export const roomService = new RoomService(roomRepository, equipmentRepository);
export const equipmentService = new EquipmentService(
  equipmentRepository,
  roomRepository,
  loanRepository
);
