// Tutup tawaran PENDING yang sudah lewat expiresAt. Untuk cron:
//   0 * * * * cd /path/proyek && npm run offers:expire
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const result = await prisma.offer.updateMany({
    where: { status: "PENDING", expiresAt: { lte: new Date() } },
    data: { status: "EXPIRED" },
  });
  console.log(`${result.count} tawaran ditandai kedaluwarsa.`);
} finally {
  await prisma.$disconnect();
}
