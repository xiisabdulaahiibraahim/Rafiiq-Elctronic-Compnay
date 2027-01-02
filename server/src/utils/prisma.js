import { PrismaClient } from '@prisma/client';
import '../config.js';
import { databaseUrl } from './databaseUrl.js';

export const prisma = new PrismaClient({ datasourceUrl: databaseUrl() });
