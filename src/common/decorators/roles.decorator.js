import { SetMetadata } from '@nestjs/common';

const ROLES_KEY = 'roles';
const Roles = (...roles) => SetMetadata(ROLES_KEY, roles);

export { Roles, ROLES_KEY };
