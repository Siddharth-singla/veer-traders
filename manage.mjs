import { migrate } from "./lib/migrations.mjs";
import { readFileSync, existsSync } from "node:fs";
import { backup } from "node:sqlite";
import { resolve, relative, isAbsolute } from "node:path";
import { provision, connect, rotate } from "./lib/vault.mjs";
import { execFileSync } from "node:child_process";
const [op, path, target] = process.argv.slice(2);
function outside(p) {
  if (
    !p ||
    !isAbsolute(p) ||
    (!relative(process.cwd(), p).startsWith("..") &&
      !isAbsolute(relative(process.cwd(), p)))
  )
    throw Error("Use an absolute private path outside the project");
  return resolve(p);
}
const file = outside(path);
if (op === "migrate") {
  const db = connect(file);
  try {
    const before = db.prepare("SELECT body FROM catalogue").get().body;
    migrate(db);
    if (before !== db.prepare("SELECT body FROM catalogue").get().body)
      throw Error("Data mismatch");
    console.log("Schema v2 verified. Catalogue unchanged.");
  } finally {
    db.close();
  }
} else if (op === "backup") {
  const dest = outside(target);
  if (existsSync(dest)) throw Error("Choose a fresh backup filename");
  const db = connect(file);
  try {
    await backup(db, dest);
  } finally {
    db.close();
  }
} else {
  if (!process.stdout.isTTY) throw Error("Use a private interactive terminal");
  let key;
  if (op === "init") {
    execFileSync(process.execPath, ["catalog.mjs"]);
    const read = (f) => JSON.parse(readFileSync(f, "utf8"));
    key = provision(file, read("categories.json"), read("products.json"));
  } else if (op === "rotate") {
    const db = connect(file);
    try {
      key = rotate(db);
    } finally {
      db.close();
    }
  } else throw Error("Expected init, rotate or backup");
  console.log("Save this owner key in a password manager now. Shown once.");
  process.stdout.write(key + "\n");
}
