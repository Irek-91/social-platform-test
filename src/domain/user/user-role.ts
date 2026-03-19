export const USER_ROLE = {
  USER: 'USER',
  ADMIN: 'ADMIN'
} as const;

export const USER_ROLES = [USER_ROLE.USER, USER_ROLE.ADMIN] as const;
export type UserRole = (typeof USER_ROLES)[number];
