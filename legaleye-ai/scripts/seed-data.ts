import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@legaleye.ai' },
    update: {},
    create: {
      email: 'admin@legaleye.ai',
      name: 'LegalEye Admin',
      credits: 100,
    },
  })
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
