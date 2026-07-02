import { EmailAlreadyUsedError, ValidationError } from '../../domain/errors/domain-error';
import { Role } from '../../domain/users/role';
import { User } from '../../domain/users/user.entity';
import { PasswordHasher } from '../ports/password-hasher';
import { UserRepository } from '../ports/user-repository';

export interface RegisterUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

// L'inscription publique crée toujours un VISITOR : un utilisateur ne peut pas
// s'auto-attribuer un rôle privilégié. Les rôles supérieurs sont posés par le seed
// ou par un ADMIN.
export class RegisterUserUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(input: RegisterUserInput): Promise<User> {
    const email = input.email.trim().toLowerCase();
    if (input.password.length < 8) {
      throw new ValidationError('Le mot de passe doit contenir au moins 8 caractères.');
    }

    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new EmailAlreadyUsedError(email);
    }

    const passwordHash = await this.hasher.hash(input.password);
    return this.users.create({
      email,
      passwordHash,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      role: Role.VISITOR,
    });
  }
}
