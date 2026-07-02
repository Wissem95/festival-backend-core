import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../../domain/users/role';
import { User } from '../../../domain/users/user.entity';

// Représentation publique d'un utilisateur : ne contient jamais le passwordHash.
export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'visitor@festival.local' })
  email: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty({ enum: Role })
  role: Role;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}

export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    createdAt: user.createdAt,
  };
}
