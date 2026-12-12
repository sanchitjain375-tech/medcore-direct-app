import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function purgeDemo() {
  console.log("Purging all DEMO records...");
  await prisma.order.deleteMany({ where: { isDemo: true } });
  await prisma.comboBundle.deleteMany({ where: { isDemo: true } });
  await prisma.inventoryBatch.deleteMany({ where: { isDemo: true } });
  await prisma.productVariant.deleteMany({ where: { isDemo: true } });
  await prisma.product.deleteMany({ where: { isDemo: true } });
  await prisma.supplier.deleteMany({ where: { isDemo: true } });
  await prisma.manufacturer.deleteMany({ where: { isDemo: true } });
  await prisma.brand.deleteMany({ where: { isDemo: true } });
  await prisma.category.deleteMany({ where: { isDemo: true } });
  await prisma.customerProfile.deleteMany({ where: { isDemo: true } });
  await prisma.user.deleteMany({ where: { isDemo: true } });
  await prisma.serviceablePincode.deleteMany({ where: { isDemo: true } });
  await prisma.warehouse.deleteMany({ where: { isDemo: true } });
  console.log("All DEMO records removed.");
}

purgeDemo()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
