import { RepositoryContext, UnitOfWork } from '../../application/ports/unit-of-work';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaEventRepository } from './prisma-event.repository';
import { PrismaReservationRepository } from './prisma-reservation.repository';
import { PrismaTimeSlotRepository } from './prisma-time-slot.repository';
import { PrismaUserRepository } from './prisma-user.repository';
import { PrismaVenueRepository } from './prisma-venue.repository';

// Implémentation Prisma de l'UnitOfWork : ouvre une transaction interactive et
// fournit des repositories liés au client transactionnel. Tout le travail passé à
// execute() est validé (commit) ou annulé (rollback) atomiquement.
export class PrismaUnitOfWork implements UnitOfWork {
  constructor(private readonly prisma: PrismaService) {}

  execute<T>(work: (ctx: RepositoryContext) => Promise<T>): Promise<T> {
    return this.prisma.$transaction((tx) => {
      const ctx: RepositoryContext = {
        users: new PrismaUserRepository(tx),
        events: new PrismaEventRepository(tx),
        venues: new PrismaVenueRepository(tx),
        slots: new PrismaTimeSlotRepository(tx),
        reservations: new PrismaReservationRepository(tx),
      };
      return work(ctx);
    });
  }
}
