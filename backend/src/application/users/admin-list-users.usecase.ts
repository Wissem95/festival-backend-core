import { User } from '../../domain/users/user.entity';
import { UserRepository } from '../ports/user-repository';

export class AdminListUsersUseCase {
  constructor(private readonly users: UserRepository) {}

  execute(): Promise<User[]> {
    return this.users.findAll();
  }
}
