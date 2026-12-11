/**
 * Create a person who can use /admin/extraction, or reset their password.
 *
 *   npx tsx scripts/laws/create-user.ts <email> "<Name>" <ADMIN|EDITOR|REVIEWER>
 *
 * Prints a new random password to give to that person.
 */
import { randomBytes } from "crypto";
import { PrismaClient, UserRole } from "@prisma/client";
import { hashPassword } from "../../lib/reviewAuth";

const prisma = new PrismaClient();

async function main() {
  const [email, name, role] = process.argv.slice(2);
  if (!email || !name || !role || !(role in UserRole)) {
    throw new Error('usage: create-user.ts <email> "<Name>" <ADMIN|EDITOR|REVIEWER>');
  }
  const password = randomBytes(9).toString("base64url");
  const passwordHash = await hashPassword(password);
  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    create: { email: email.toLowerCase(), name, role: role as UserRole, passwordHash },
    update: { name, role: role as UserRole, passwordHash, active: true },
  });
  console.log(`${name} <${email}> is ${role}. Password: ${password}`);
}

main()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
