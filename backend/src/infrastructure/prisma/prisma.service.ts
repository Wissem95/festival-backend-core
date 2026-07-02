import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

// Sous-ensemble « délégués de modèles » de PrismaClient. Le client normal et le
// client transactionnel ($transaction) le satisfont tous les deux : les repositories
// peuvent donc travailler indifféremment hors ou dans une transaction.
export type PrismaModelClient = Pick<
  PrismaClient,
  'user' | 'venue' | 'event' | 'timeSlot' | 'reservation'
>;

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
