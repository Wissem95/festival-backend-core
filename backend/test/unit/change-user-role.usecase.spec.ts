import { ChangeUserRoleUseCase } from '../../src/application/users/change-user-role.usecase';
import { ForbiddenAccessError, NotFoundError } from '../../src/domain/errors/domain-error';
import { Role } from '../../src/domain/users/role';
import { makeUser } from '../support/builders';
import { InMemoryUserRepository } from '../support/in-memory-repositories';

describe('ChangeUserRoleUseCase', () => {
  it('change le rôle d\'un utilisateur', async () => {
    const users = new InMemoryUserRepository([makeUser({ id: 'u1', role: Role.VISITOR })]);
    const useCase = new ChangeUserRoleUseCase(users);

    const result = await useCase.execute({
      targetUserId: 'u1',
      role: Role.STAFF,
      requester: { userId: 'admin-1', role: Role.ADMIN },
    });

    expect(result.role).toBe(Role.STAFF);
    expect((await users.findById('u1'))?.role).toBe(Role.STAFF);
  });

  it('interdit à un admin de changer son propre rôle', async () => {
    const users = new InMemoryUserRepository([makeUser({ id: 'admin-1', role: Role.ADMIN })]);
    const useCase = new ChangeUserRoleUseCase(users);

    await expect(
      useCase.execute({
        targetUserId: 'admin-1',
        role: Role.VISITOR,
        requester: { userId: 'admin-1', role: Role.ADMIN },
      }),
    ).rejects.toBeInstanceOf(ForbiddenAccessError);
  });

  it('échoue si l\'utilisateur cible est introuvable', async () => {
    const users = new InMemoryUserRepository([]);
    const useCase = new ChangeUserRoleUseCase(users);

    await expect(
      useCase.execute({
        targetUserId: 'inconnu',
        role: Role.STAFF,
        requester: { userId: 'admin-1', role: Role.ADMIN },
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
