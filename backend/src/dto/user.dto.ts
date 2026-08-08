import { IsEnum, IsNotEmpty } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class UpdateUserRoleDto {
  @IsEnum(UserRole, { message: 'Invalid role' })
  @IsNotEmpty()
  role: UserRole;
}
