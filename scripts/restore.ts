/**
 * Puts a saved copy back into a database.
 *   npm run restore -- --from backups/<folder> --db <database name>
 * It refuses to touch a database that already has data unless you also add  --replace yes  and type the database name when asked.
 */
import fs from "fs";
import path from "path";
import readline from "readline";
import { createGunzip } from "zlib";
import mongoose from "mongoose";

const { EJSON } = mongoose.mongo.BSON;
const args = Object.fromEntries(process.argv.slice(2).flatMap((a, i, all) => (a.startsWith("--") ? [[a.slice(2), all[i + 1]]] : [])));
const ask = (q: string) => new Promise<string>((r) => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, (a) => { rl.close(); r(a.trim()); }); });

async function main() {
  const { from, db: dbName, replace } = args as Record<string, string>;
  if (!from || !dbName) throw new Error("Usage: npm run restore -- --from backups/<folder> --db <database name>");
  const info = path.join(from, "backup.json");
  if (!fs.existsSync(info)) throw new Error("That folder is not a finished backup.");
  const { counts } = JSON.parse(fs.readFileSync(info, "utf8")) as { counts: Record<string, number> };
  await mongoose.connect(process.env.MONGODB_URI!, { dbName });
  const db = mongoose.connection.db!;
  let existing = 0;
  for (const name of Object.keys(counts)) existing += await db.collection(name).countDocuments();
  if (existing) {
    if (replace !== "yes") throw new Error(`"${dbName}" already has ${existing} records. Nothing was changed. Restore into a new database name, or add --replace yes.`);
    if ((await ask(`This erases the ${existing} records now in "${dbName}". Type the database name to continue: `)) !== dbName) throw new Error("Names did not match. Nothing was changed.");
  }
  for (const [name, expected] of Object.entries(counts)) {
    const col = db.collection(name);
    if (existing) await col.deleteMany({});
    let batch: Record<string, unknown>[] = [], n = 0;
    const flush = async () => { if (batch.length) { await col.insertMany(batch as never[]); n += batch.length; batch = []; } };
    const lines = readline.createInterface({ input: fs.createReadStream(path.join(from, `${name}.jsonl.gz`)).pipe(createGunzip()), crlfDelay: Infinity });
    for await (const line of lines) { if (!line) continue; batch.push(EJSON.parse(line, { relaxed: false })); if (batch.length >= 200) await flush(); }
    await flush();
    console.log(`  ${name}: ${n}${n === expected ? "" : ` (expected ${expected}!)`}`);
  }
  console.log("Restore finished.");
}
main().catch((e) => { console.error("Restore stopped:", e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
