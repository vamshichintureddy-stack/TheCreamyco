/**
 * Saves a copy of the whole website database on this computer.
 *   npm run backup
 * It only reads the database. Each copy goes in its own dated folder inside "backups", which is never uploaded to GitHub.
 */
import fs from "fs";
import path from "path";
import { createGzip } from "zlib";
import { once } from "events";
import { finished } from "stream/promises";
import mongoose from "mongoose";

const { EJSON } = mongoose.mongo.BSON;
async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Run this from the website folder.");
  const dbName = process.env.MONGODB_DB || "thecreamyco";
  await mongoose.connect(process.env.MONGODB_URI, { dbName });
  const db = mongoose.connection.db!;
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const dir = path.join(process.cwd(), "backups", `${dbName}-${stamp}`);
  fs.mkdirSync(dir, { recursive: true });
  const counts: Record<string, number> = {};
  for (const { name, type } of await db.listCollections().toArray()) {
    if (type === "view" || name.startsWith("system.")) continue;
    const gz = createGzip();
    const file = fs.createWriteStream(path.join(dir, `${name}.jsonl.gz`), { mode: 0o600 });
    gz.pipe(file);
    let n = 0;
    for await (const doc of db.collection(name).find()) {
      if (!gz.write(EJSON.stringify(doc, { relaxed: false }) + "\n")) await once(gz, "drain");
      n++;
    }
    gz.end();
    await finished(file);
    counts[name] = n;
    console.log(`  ${name}: ${n}`);
  }
  // Written last: a folder without this file is an unfinished copy.
  fs.writeFileSync(path.join(dir, "backup.json"), JSON.stringify({ database: dbName, madeAt: new Date().toISOString(), counts }, null, 2));
  console.log(`\nBackup saved in ${dir}\nIt holds customer details, so keep it private.`);
}
main().catch((e) => { console.error("Backup failed:", e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
