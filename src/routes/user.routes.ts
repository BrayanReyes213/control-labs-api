import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import {
  validateUserActivePayload,
  validateUserPayload,
  validateUserRolePayload,
  validateUserUpdatePayload
} from '../middlewares/validateUser.middleware';

const router = Router();

router.post('/', validateUserPayload, UserController.createUser);
router.get('/', UserController.getUsers);
router.get('/:id', UserController.getUserById);
router.patch('/:id', validateUserUpdatePayload, UserController.updateUser);
router.patch('/:id/active', validateUserActivePayload, UserController.setUserActive);
router.patch('/:id/role', validateUserRolePayload, UserController.changeUserRole);

export default router;
