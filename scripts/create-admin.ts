/**
 * Creates or updates an admin account. There is no public admin sign-up.
 *   npm run create-admin -- --email Thecremyco@gmail.com --name "VAMSHI REDDY" --mobile 6309312041 --role super_admin
 * You'll be prompted for the password (or set ADMIN_PASSWORD in the environment for CI).
 * Roles: super_admin | admin | order_manager | content_manager
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline";
import { User } from "../src/lib/models";

const args = Object.fromEntries(
  process.argv.slice(2).reduce<string[][]>((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1]]] : acc), [])
);

function ask(q: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((res) => {
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => { if (s.startsWith(q)) process.stdout.write(s); else process.stdout.write("*"); };
    rl.question(q, (a) => { rl.close(); process.stdout.write("\n"); res(a); });
  });
}

async function main() {
  const { email, name, mobile, role = "super_admin" } = args as Record<string, string>;
  if (!email || !name || !mobile) throw new Error('Usage: npm run create-admin -- --email you@x.com --name "Full Name" --mobile 9XXXXXXXXX [--role super_admin]');
  if (!["super_admin", "admin", "order_manager", "content_manager"].includes(role)) throw new Error("Invalid role");
  const password = process.env.ADMIN_PASSWORD || (await ask("Password (min 12 chars): "));
  if (password.length < 12) throw new Error("Admin passwords must be at least 12 characters.");
  await mongoose.connect(process.env.MONGODB_URI!, { dbName: process.env.MONGODB_DB || "thecreamyco" });
  const passwordHash = await bcrypt.hash(password, 12);
  await User.updateOne(
    { email: email.toLowerCase() },
    { $set: { name, mobile, role, passwordHash, active: true, emailVerified: true }, $inc: { tokenVersion: 1 } },
    { upsert: true }
  );
  console.log(`✓ ${role} account ready for ${email}. Sign in at /admin/login`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
