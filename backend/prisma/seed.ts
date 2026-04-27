import bcrypt from "bcrypt";
import { PrismaClient, UserRole } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const categories = [
  { id: "cat-001", name: "Hiking", description: "Mountain and trail hiking experiences" },
  { id: "cat-002", name: "Wildlife", description: "Animal observation and nature watching" },
  { id: "cat-003", name: "Water Sports", description: "Kayaking, rafting, snorkeling" },
  { id: "cat-004", name: "Climbing", description: "Rock climbing and mountaineering" },
];

const ADMIN_USER = {
  id: "admin-001",
  email: "admin@travelguia.example",
  displayName: "Admin User",
  role: UserRole.ADMIN,
  passwordPlain: process.env.ADMIN_PASSWORD ?? "Admin123!",
};

async function seed() {
  console.log("Seeding categories...");
  for (const category of categories) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: {},
      create: category,
    });
  }

  const passwordHash = await bcrypt.hash(ADMIN_USER.passwordPlain, 10);

  console.log("Seeding admin user...");
  await prisma.user.upsert({
    where: { id: ADMIN_USER.id },
    update: {
      email: ADMIN_USER.email,
      passwordHash,
      displayName: ADMIN_USER.displayName,
      role: ADMIN_USER.role,
    },
    create: {
      id: ADMIN_USER.id,
      email: ADMIN_USER.email,
      passwordHash,
      displayName: ADMIN_USER.displayName,
      role: ADMIN_USER.role,
    },
  });
}

seed()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
