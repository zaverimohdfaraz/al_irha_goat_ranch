/**
 * Exports every collection to ./backups/<timestamp>/<collection>.json (Extended JSON, keeps ObjectIds & dates).
 *   npm run backup
 * Complements Atlas backups (see SECURITY.md → Backups). Restore with:
 *   mongoimport --uri "$MONGODB_URI" --collection <name> --file <name>.json --jsonArray
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import { EJSON } from "bson";
import { connectDB } from "../src/lib/db";

async function main() {
  const conn = await connectDB();
  const db = conn.connection.db!;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = path.join(process.cwd(), "backups", stamp);
  await mkdir(dir, { recursive: true });
  const skip = new Set(["ratelimits"]);
  for (const { name } of await db.listCollections().toArray()) {
    if (skip.has(name)) continue;
    const docs = await db.collection(name).find({}).toArray();
    await writeFile(path.join(dir, `${name}.json`), EJSON.stringify(docs, undefined, 2, { relaxed: false }));
    console.log(`${name}: ${docs.length}`);
  }
  console.log(`Backup written to ${dir}`);
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
