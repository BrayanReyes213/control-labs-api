export type UserRole = 'ADMIN' | 'GUARDA' | 'INSTRUCTOR';

export interface ICreateUserDTO {
  nombre: string;
  email: string;
  rol: UserRole;
}

export interface IUpdateUserDTO {
  nombre?: string;
  email?: string;
}

export interface IUpdateUserActiveDTO {
  activo: boolean;
}

export interface IChangeUserRoleDTO {
  rol: UserRole;
}
