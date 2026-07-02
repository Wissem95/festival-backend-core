import { NotFoundError } from '../../domain/errors/domain-error';
import { User } from '../../domain/users/user.entity';
import { UserRepository } from '../ports/user-repository';

export class GetCurrentUserUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(userId: string): Promise<User> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new NotFoundError('Utilisateur', userId);
    }
    return user;
  }
}
