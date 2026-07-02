import { LoginUseCase } from '../../src/application/auth/login.usecase';
import { RegisterUserUseCase } from '../../src/application/auth/register-user.usecase';
import { EmailAlreadyUsedError, InvalidCredentialsError } from '../../src/domain/errors/domain-error';
import { Role } from '../../src/domain/users/role';
import { BcryptPasswordHasher } from '../../src/infrastructure/auth/bcrypt-password-hasher';
import {
  FakePasswordHasher,
  FakeTokenService,
  InMemoryUserRepository,
} from '../support/in-memory-repositories';

describe('RegisterUserUseCase', () => {
  it('hache réellement le mot de passe et crée un VISITOR', async () => {
    const users = new InMemoryUserRepository();
    // Vrai hasher bcrypt : on prouve que le clair n'est jamais stocké.
    const hasher = new BcryptPasswordHasher();
    const useCase = new RegisterUserUseCase(users, hasher);

    const user = await useCase.execute({
      email: 'Nouveau@Festival.local',
      password: 'Password123!',
      firstName: 'Camille',
      lastName: 'Durand',
    });

    expect(user.role).toBe(Role.VISITOR);
    // L'email est normalisé et le mot de passe n'est jamais stocké en clair.
    expect(user.email).toBe('nouveau@festival.local');
    expect(user.passwordHash).not.toBe('Password123!');
    expect(user.passwordHash).not.toContain('Password123!');
    expect(user.passwordHash.startsWith('$2')).toBe(true);
    expect(await hasher.compare('Password123!', user.passwordHash)).toBe(true);
  });

  it('refuse un email déjà utilisé', async () => {
    const users = new InMemoryUserRepository();
    const hasher = new FakePasswordHasher();
    const useCase = new RegisterUserUseCase(users, hasher);
    await useCase.execute({
      email: 'dup@festival.local',
      password: 'Password123!',
      firstName: 'A',
      lastName: 'B',
    });

    await expect(
      useCase.execute({
        email: 'dup@festival.local',
        password: 'Password123!',
        firstName: 'C',
        lastName: 'D',
      }),
    ).rejects.toBeInstanceOf(EmailAlreadyUsedError);
  });
});

describe('LoginUseCase', () => {
  async function seededRepo(): Promise<InMemoryUserRepository> {
    const users = new InMemoryUserRepository();
    const hasher = new FakePasswordHasher();
    await users.create({
      email: 'visitor@festival.local',
      passwordHash: await hasher.hash('Password123!'),
      firstName: 'Victor',
      lastName: 'Lefèvre',
      role: Role.VISITOR,
    });
    return users;
  }

  it('retourne un token pour de bons identifiants', async () => {
    const users = await seededRepo();
    const useCase = new LoginUseCase(users, new FakePasswordHasher(), new FakeTokenService());

    const result = await useCase.execute({
      email: 'visitor@festival.local',
      password: 'Password123!',
    });

    expect(result.accessToken).toContain('token:');
    expect(result.user.email).toBe('visitor@festival.local');
  });

  it('refuse un mauvais mot de passe', async () => {
    const users = await seededRepo();
    const useCase = new LoginUseCase(users, new FakePasswordHasher(), new FakeTokenService());

    await expect(
      useCase.execute({ email: 'visitor@festival.local', password: 'wrong' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('refuse un email inconnu (même erreur générique)', async () => {
    const users = await seededRepo();
    const useCase = new LoginUseCase(users, new FakePasswordHasher(), new FakeTokenService());

    await expect(
      useCase.execute({ email: 'inconnu@festival.local', password: 'Password123!' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});
