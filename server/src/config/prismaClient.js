import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const safeProfileSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  resumeUrls: true,
  createdAt: true,
  updatedAt: true,
};

export default prisma;
