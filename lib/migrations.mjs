// SQLite schema v1 accepts the original unversioned layout without rewriting data.
const base = `
CREATE TABLE IF NOT EXISTS catalogue(id INTEGER PRIMARY KEY CHECK(id=1),version INTEGER NOT NULL,body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS pictures(id TEXT PRIMARY KEY,bytes BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS owner(id INTEGER PRIMARY KEY CHECK(id=1),auth TEXT NOT NULL,attempts INTEGER DEFAULT 0,since INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);`;
const constraints = `
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
CREATE TRIGGER catalogue_guard BEFORE UPDATE ON catalogue BEGIN
 SELECT CASE WHEN NEW.version<>OLD.version+1 THEN RAISE(ABORT,'Version mismatch') END;
 SELECT CASE WHEN json_valid(NEW.body)=0 OR json_type(NEW.body,'$.brands') IS NOT 'array' OR json_type(NEW.body,'$.items') IS NOT 'array' THEN RAISE(ABORT,'Invalid catalogue') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM json_each(NEW.body,'$.items') p WHERE NOT EXISTS(SELECT 1 FROM json_each(NEW.body,'$.brands') b WHERE b.value->>'id'=p.value->>'brandId')) THEN RAISE(ABORT,'Missing brand') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM json_each(NEW.body,'$.items') GROUP BY value->>'slug' HAVING COUNT(*)>1) THEN RAISE(ABORT,'Duplicate URL') END;
END;`;
export function migrate(db) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const version = Number(
      db.prepare("PRAGMA user_version").get().user_version,
    );
    if (version > 2) throw Error("Unsupported database version");
    if (version < 1) db.exec(base);
    if (version < 2) db.exec(constraints);
    if (db.prepare("PRAGMA integrity_check").get().integrity_check !== "ok")
      throw Error("Database integrity check failed");
    db.exec("PRAGMA user_version=2; COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
