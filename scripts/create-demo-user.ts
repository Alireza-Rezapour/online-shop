import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../lib/generated/prisma/client";
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_USER_ID } from "../lib/demo";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const hash = await hashPassword(DEMO_PASSWORD);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      role: "admin",
      banned: false,
      banReason: null,
      banExpires: null,
      emailVerified: true,
    },
    create: {
      id: DEMO_USER_ID,
      name: "کاربر دمو",
      firstName: "کاربر",
      lastName: "دمو",
      email: DEMO_EMAIL,
      emailVerified: true,
      role: "admin",
      banned: false,
      gender: "male",
    },
  });

  await prisma.account.upsert({
    where: { id: `acc-${user.id}` },
    update: { password: hash },
    create: {
      id: `acc-${user.id}`,
      accountId: user.id,
      providerId: "credential",
      userId: user.id,
      password: hash,
    },
  });

  console.log(`Demo user ready: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
