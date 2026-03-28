import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";

const globalPrismaV2 = global as unknown as { prismaV2: PrismaClient };

// Polyfill WebSockets for Neon Serverless
neonConfig.webSocketConstructor = ws;

export const prisma =
  globalPrismaV2.prismaV2 ||
  new PrismaClient({
    adapter: new PrismaNeon(new Pool({ connectionString: process.env.DATABASE_URL })),
  });

if (process.env.NODE_ENV !== "production") globalPrismaV2.prismaV2 = prisma;
