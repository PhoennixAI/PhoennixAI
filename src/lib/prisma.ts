import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const cachedPrisma =
  globalForPrisma.prisma &&
  'teamMember' in globalForPrisma.prisma &&
  'demoCarouselSlide' in globalForPrisma.prisma &&
  'demoHubItem' in globalForPrisma.prisma
    ? globalForPrisma.prisma
    : undefined;

/** Shared Prisma Client singleton for Node.js route handlers and server components. */
export const prisma =
  cachedPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

