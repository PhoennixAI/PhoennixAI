import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const cachedPrisma =
  globalForPrisma.prisma &&
  'indicativePackage' in globalForPrisma.prisma &&
  'teamMember' in globalForPrisma.prisma &&
  'testimonial' in globalForPrisma.prisma &&
  'demoCarouselSlide' in globalForPrisma.prisma &&
  'demoHubItem' in globalForPrisma.prisma
    ? globalForPrisma.prisma
    : undefined;

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  return new PrismaClient({
    ...(connectionString ? { adapter: new PrismaNeon({ connectionString }) } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

/** Shared Prisma Client singleton for Node.js route handlers and server components. */
export const prisma = cachedPrisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

